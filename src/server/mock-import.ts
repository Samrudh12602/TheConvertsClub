import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import type { ParsedMock } from "@/lib/mock-docx";
import { topicFor } from "@/lib/mock-topics";
import { stripMarkup } from "@/lib/rich";

export class MockImportError extends Error {}

export interface MockSettings {
  slug: string; title: string; description?: string | null; durationMin: number; isTest: boolean; sortOrder: number;
  status: "DRAFT" | "PUBLISHED"; releaseAt: Date | null; marks: number; negative: number;
  /** SNAP (default), CAT or XAT. */ exam?: "SNAP" | "CAT" | "XAT";
  /** Minutes per section for a sectional exam (CAT: 40). Null for one clock over the whole paper. */ sectionMin?: number | null;
  /** Negative marks for a type-in-the-answer question (CAT: 0). Defaults to `negative`. */ titaNegative?: number;
  /** XAT: minutes of the locked last part (General Knowledge: 10). The sections before it share the rest of the duration. */ lastPartMin?: number | null;
}

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** What a stored paper needs before it can be saved: four options each, a key, numbered 1..n. A paper with problems is never stored. */
function assertSound(p: ParsedMock) {
  if (p.problems.length) throw new MockImportError(`The paper has problems: ${p.problems.slice(0, 5).join("; ")}${p.problems.length > 5 ? ` (and ${p.problems.length - 5} more)` : ""}`);
  if (p.total === 0) throw new MockImportError("No questions were found in that file.");
}

type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];

/**
 * Writes the sections and questions, and stores the pictures they use. A picture used in a question (stem, options, passage) is stored for
 * the exam; one used in a solution is stored separately, so it is only ever served after the student has submitted.
 */
async function writeQuestions(tx: Tx, mockId: string, p: ParsedMock, marks: number, negative: number, titaNegative: number = negative, lastSectionNegative: number | null = null) {
  const images = p.images ?? [];
  const stored = new Map<string, { id: string; index: number; scope: "QUESTION" | "SOLUTION" }>();
  const fix = (text: string | null | undefined, scope: "QUESTION" | "SOLUTION") => (text ?? "").replace(/\[\[img:(\d+)(\|\d+)?\]\]/g, (m, idx: string, w: string | undefined) => {
    const index = Number(idx);
    if (!images[index]) return "";
    const key = `${index}|${scope}`;
    let row = stored.get(key);
    if (!row) { row = { id: randomBytes(12).toString("hex"), index, scope }; stored.set(key, row); }
    return `[[img:${row.id}${w ?? ""}]]`;
  });
  for (const [si, s] of p.sections.entries()) {
    const sec = await tx.mockSection.create({ data: { mockId, name: s.name, sortOrder: si } });
    await tx.mockQuestion.createMany({
      data: s.questions.map((q) => {
        const ctxText = q.context?.lines?.join(" ") ?? "";
        const context = q.context ? { lines: q.context.lines.map((l) => fix(l, "QUESTION")), table: q.context.table ? q.context.table.map((r) => r.map((c) => fix(c, "QUESTION"))) : null } : undefined;
        return { mockId, sectionId: sec.id, number: q.number, stem: fix(q.stem, "QUESTION"), context, options: q.options.map((o) => fix(o, "QUESTION")), correct: q.correct, kind: q.kind, correctText: q.correctText, explanation: q.explanation === null ? null : fix(q.explanation, "SOLUTION"), topic: topicFor(s.name, stripMarkup(`${ctxText} ${q.stem}`), q.number), marks, negative: q.kind === "TITA" ? titaNegative : lastSectionNegative !== null && si === p.sections.length - 1 ? lastSectionNegative : negative };
      }),
    });
  }
  if (stored.size) await tx.mockImage.createMany({ data: [...stored.values()].map((r) => ({ id: r.id, mockId, scope: r.scope, contentType: images[r.index].contentType, bytes: Buffer.from(images[r.index].bytes) })) });
}

/** Creates a mock from a parsed paper. With `replaceSlug`, an existing mock with that slug is replaced, but only while nobody has attempted it. */
export async function createMockFromParsed(p: ParsedMock, s: MockSettings, opts: { replaceSlug?: boolean } = {}) {
  assertSound(p);
  if (!s.slug) throw new MockImportError("Give the mock a short URL name.");
  const existing = await db.mock.findUnique({ where: { slug: s.slug }, include: { _count: { select: { attempts: true } } } });
  if (existing && !opts.replaceSlug) throw new MockImportError(`There is already a mock called “${s.slug}”. Pick another URL name.`);
  if (existing && existing._count.attempts > 0) throw new MockImportError("That mock already has attempts, so its questions can't be replaced.");
  return db.$transaction(async (tx) => {
    if (existing) await tx.mock.delete({ where: { id: existing.id } });
    const mock = await tx.mock.create({
      data: {
        slug: s.slug, title: s.title, exam: s.exam ?? "SNAP", sectionMin: s.sectionMin ?? null, lastPartMin: s.lastPartMin ?? null, durationMin: s.durationMin, isTest: s.isTest, sortOrder: s.sortOrder, status: s.status, releaseAt: s.releaseAt,
        description: s.description || (s.exam === "XAT" ? `${p.total} questions, ${s.durationMin} minutes: a ${s.durationMin - (s.lastPartMin ?? 10)}-minute Part 1 (Verbal & Logical Reasoning, Decision Making, Quantitative Aptitude & DI) and ${s.lastPartMin ?? 10} minutes of General Knowledge, in the XAT format: +${s.marks} for a right answer, −${s.negative} for a wrong one in Part 1.` : s.exam === "CAT" ? `${p.total} questions, ${s.durationMin} minutes in three timed sections of ${s.sectionMin ?? 40}: +${s.marks} for a right answer, −${s.negative} for a wrong MCQ and no negative on type-in answers, in the CAT format.` : `${p.total} questions, ${s.durationMin} minutes, +${s.marks} for a right answer and −${s.negative} for a wrong one, in the SNAP exam format.`),
      },
    });
    await writeQuestions(tx, mock.id, p, s.marks, s.negative, s.titaNegative ?? s.negative, s.lastPartMin ? 0 : null);
    return mock;
  }, { timeout: 60_000, maxWait: 15_000 });
}

/** Swaps the questions of an existing mock for a new paper. Refused once anyone has attempted it. */
export async function replaceMockPaper(mockId: string, p: ParsedMock, marking?: { marks: number; negative: number }) {
  assertSound(p);
  const m = await db.mock.findUnique({ where: { id: mockId }, include: { _count: { select: { attempts: true } }, questions: { take: 1, select: { marks: true, negative: true } } } });
  if (!m) throw new MockImportError("Mock not found.");
  if (m._count.attempts > 0) throw new MockImportError("Students have already attempted this mock, so its questions can't be replaced. Create a new mock instead.");
  const marks = marking?.marks ?? m.questions[0]?.marks ?? 1;
  const negative = marking?.negative ?? m.questions[0]?.negative ?? 0.25;
  await db.$transaction(async (tx) => {
    await tx.mockSection.deleteMany({ where: { mockId } }); // questions go with their sections
    await tx.mockQuestion.deleteMany({ where: { mockId } });
    await tx.mockImage.deleteMany({ where: { mockId } });
    await writeQuestions(tx, mockId, p, marks, negative, m.exam === "CAT" ? 0 : negative, m.lastPartMin ? 0 : null);
    if (m.status === "PUBLISHED") await tx.mock.update({ where: { id: mockId }, data: { status: "DRAFT" } }); // re-check it before students see it
  }, { timeout: 60_000, maxWait: 15_000 });
  return { total: p.total, hidden: m.status === "PUBLISHED" };
}

/** The next "SNAP 2026 Mock N" number for a series mock. */
export async function nextMockNumber(exam: "SNAP" | "CAT" | "XAT" = "SNAP"): Promise<number> {
  const top = await db.mock.aggregate({ where: { isTest: false, exam }, _max: { sortOrder: true } });
  return (top._max.sortOrder ?? 0) + 1;
}

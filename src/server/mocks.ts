import type { CreditKind, Mock } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { analyse, percentile, scoringRules, titaCorrect, MIN_COHORT_FOR_QUESTION_STATS, type Analysis, type QInfo, type RInfo, type ScoringRules } from "@/lib/mock-analysis";
import { canSaveInParts, canSaveInSection, currentSectionIndex, part1Ms, sectionBoundaries } from "@/lib/mock-sections";
import { consumeCredit, getBalances, lockUser, reserveCredit } from "@/server/credits";
import { alertOwner, who } from "@/server/owner-alerts";

/**
 * SNAP and CAT mocks. The questions and the answer key live only here: the exam page is sent the questions without the key, every
 * save is checked against a deadline the server set, and marks are worked out on the server when the attempt closes.
 */

export class MockError extends Error {}

export const SNAP_MOCK_KIND: CreditKind = "SNAP_MOCK";
export const SNAP_TEST_KIND: CreditKind = "SNAP_TEST_MOCK";
export const CAT_MOCK_KIND: CreditKind = "CAT_MOCK";
/** Which credit a mock spends: CAT mocks have their own, SNAP has a series credit and a test credit. They are never interchangeable. */
export const XAT_MOCK_KIND: CreditKind = "XAT_MOCK";
export const creditKindFor = (m: Pick<Mock, "isTest" | "exam">): CreditKind => (m.exam === "XAT" ? XAT_MOCK_KIND : m.exam === "CAT" ? CAT_MOCK_KIND : m.isTest ? SNAP_TEST_KIND : SNAP_MOCK_KIND);

/** A mock can be taken once it is published and its release time (if any) has passed. */
export const isReleased = (m: Pick<Mock, "status" | "releaseAt">, at = new Date()) => m.status === "PUBLISHED" && (!m.releaseAt || m.releaseAt <= at);

/** Seconds of grace after the deadline for a save that was already in flight. */
const GRACE_MS = 8_000;

export async function mockBalances(userId: string) {
  const bal = await getBalances(db, userId);
  return { series: bal.SNAP_MOCK?.available ?? 0, test: bal.SNAP_TEST_MOCK?.available ?? 0, cat: bal.CAT_MOCK?.available ?? 0, xat: bal.XAT_MOCK?.available ?? 0 };
}

/** What the mocks page shows a student: every published mock, their attempt (if any) and whether they can start it. */
/** Whether this student has ever had the one-per-person SNAP test mock (bought it, or taken it), so it is not offered to them again. */
export async function hadTestMock(userId: string): Promise<boolean> {
  const [granted, attempted] = await Promise.all([
    db.creditLedger.count({ where: { userId, kind: "SNAP_TEST_MOCK", type: "GRANT" } }),
    db.mockAttempt.count({ where: { userId, mock: { isTest: true } } }),
  ]);
  return granted > 0 || attempted > 0;
}

export type Exam = "SNAP" | "CAT" | "XAT";
export type ExamAccess = Record<Exam, boolean>;

/**
 * Pure: access to an exam is having been given credits for it (net of refunds) or having an attempt on one of its series mocks. A student sees and can
 * open only the exams they hold. The free test mocks are not a holding: they are open to every logged-in student and never unlock the rest of the exam.
 */
export function accessFrom(granted: Partial<Record<CreditKind, number>>, attemptExams: string[]): ExamAccess {
  return {
    SNAP: (granted.SNAP_MOCK ?? 0) > 0 || attemptExams.includes("SNAP"),
    CAT: (granted.CAT_MOCK ?? 0) > 0 || attemptExams.includes("CAT"),
    XAT: (granted.XAT_MOCK ?? 0) > 0 || attemptExams.includes("XAT"),
  };
}

/** Which exams this student holds. Everything about the other exam stays out of their portal and can't be opened. */
export async function examAccess(userId: string): Promise<ExamAccess> {
  const [rows, attempts] = await Promise.all([
    db.creditLedger.groupBy({ by: ["kind"], where: { userId, kind: { in: ["SNAP_MOCK", "CAT_MOCK", "XAT_MOCK"] }, type: { in: ["GRANT", "ADJUST"] } }, _sum: { delta: true } }),
    db.mockAttempt.findMany({ where: { userId, mock: { isTest: false } }, select: { mock: { select: { exam: true } } } }),
  ]);
  return accessFrom(Object.fromEntries(rows.map((r) => [r.kind, r._sum.delta ?? 0])), attempts.map((a) => a.mock.exam));
}

export async function listMocksFor(userId: string | null, at = new Date(), opts: { onlyMine?: boolean } = {}) {
  const mocks = await db.mock.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ isTest: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }], include: { _count: { select: { questions: true } }, sections: { select: { name: true }, orderBy: { sortOrder: "asc" } } } });
  const attempts = userId ? await db.mockAttempt.findMany({ where: { userId }, select: { id: true, mockId: true, status: true, score: true, endsAt: true, submittedAt: true } }) : [];
  const bal = userId ? await mockBalances(userId) : { series: 0, test: 0, cat: 0, xat: 0 };
  const access: ExamAccess = userId ? await examAccess(userId) : { SNAP: true, CAT: true, XAT: true };
  return {
    balances: bal,
    access,
    mocks: mocks.filter((m) => !(opts.onlyMine && userId) || m.isTest || access[m.exam as Exam]).map((m) => {
      const att = attempts.find((a) => a.mockId === m.id) ?? null;
      const expired = att?.status === "IN_PROGRESS" && att.endsAt.getTime() + GRACE_MS < at.getTime();
      return {
        id: m.id, slug: m.slug, title: m.title, description: m.description, exam: m.exam, durationMin: m.durationMin, sectionMin: m.sectionMin, lastPartMin: m.lastPartMin, isTest: m.isTest, questions: m._count.questions, sections: m.sections.map((s) => s.name),
        released: isReleased(m, at), releaseAt: m.releaseAt,
        attempt: att ? { id: att.id, status: expired ? ("SUBMITTED" as const) : att.status, score: att.score } : null,
        // A test mock is free to any logged-in student; a series mock needs a credit for its exam.
        canStart: !att && isReleased(m, at) && (m.isTest ? Boolean(userId) : (m.exam === "XAT" ? bal.xat : m.exam === "CAT" ? bal.cat : bal.series) > 0),
      };
    }),
  };
}

/** Closes an attempt: works out the marks from what was saved and stores them. Safe to call twice. */
export async function finalizeAttempt(attemptId: string) {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, include: { mock: { include: { questions: { include: { section: true }, orderBy: { number: "asc" } } } }, responses: true } });
  if (!att) throw new MockError("Attempt not found.");
  if (att.status === "SUBMITTED") return att;
  const a = analyse(att.mock.questions.map(toQInfo), att.responses.map(toRInfo), att.mock.durationMin * 60, rulesOf(att.mock));
  const submittedAt = new Date(Math.min(Date.now(), att.endsAt.getTime()));
  const moved = await db.mockAttempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS" }, data: { status: "SUBMITTED", submittedAt, score: a.score, correctCount: a.correct, wrongCount: a.wrong, skippedCount: a.skipped } });
  if (moved.count > 0) {
    const u = await db.user.findUnique({ where: { id: att.userId }, select: { name: true, email: true, phone: true, isDemo: true } });
    if (u) await alertOwner({ title: `${att.mock.title} finished: ${u.name ?? u.email}`, body: `${who(u)} scored ${a.score} out of ${a.maxScore} (${a.correct} right, ${a.wrong} wrong).`, href: `/admin/students/${att.userId}?tab=mocks`, isDemo: u.isDemo });
  }
  return db.mockAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: { mock: { include: { questions: { include: { section: true }, orderBy: { number: "asc" } } } }, responses: true } });
}

/** The scoring rules of a paper (XAT: General Knowledge scored apart, free skips then a penalty). Undefined for SNAP and CAT. */
export function rulesOf(mock: { exam: string; lastPartMin: number | null; questions: { section: { name: string } }[] }): ScoringRules | undefined {
  return mock.lastPartMin ? scoringRules(mock.exam, mock.questions.at(-1)?.section.name ?? null) : undefined;
}

export const toQInfo = (q: { id: string; number: number; section: { name: string }; topic: string | null; correct: number; marks: number; negative: number; kind?: string; correctText?: string | null }): QInfo => ({ id: q.id, number: q.number, sectionName: q.section.name, topic: q.topic, correct: q.correct, marks: q.marks, negative: q.negative, kind: q.kind === "TITA" ? "TITA" : "MCQ", correctText: q.correctText ?? null });
export const toRInfo = (r: { questionId: string; choice: number | null; answerText?: string | null; marked: boolean; visited: boolean; timeSec: number; changes: number }): RInfo => ({ questionId: r.questionId, choice: r.choice, answerText: r.answerText ?? null, marked: r.marked, visited: r.visited, timeSec: r.timeSec, changes: r.changes });

/** Starts the attempt (using one credit) or returns the one already running. A mock can be taken once per student. */
export async function startAttempt(userId: string, slug: string) {
  const mock = await db.mock.findUnique({ where: { slug } });
  if (!mock || !isReleased(mock)) throw new MockError("That mock isn't open yet.");
  const existing = await db.mockAttempt.findUnique({ where: { userId_mockId: { userId, mockId: mock.id } } });
  if (existing) {
    if (existing.status === "IN_PROGRESS" && existing.endsAt.getTime() + GRACE_MS < Date.now()) await finalizeAttempt(existing.id);
    return db.mockAttempt.findUniqueOrThrow({ where: { id: existing.id } });
  }
  const kind = creditKindFor(mock);
  // A test mock is free: any logged-in student can take it once, with no credit and no holding of the exam.
  if (mock.isTest) {
    const startedAt = new Date();
    try {
      return await db.mockAttempt.create({ data: { userId, mockId: mock.id, startedAt, endsAt: new Date(startedAt.getTime() + mock.durationMin * 60_000) } });
    } catch {
      // Two taps at once: the one-per-student rule refused the second; hand back the attempt that won.
      return db.mockAttempt.findUniqueOrThrow({ where: { userId_mockId: { userId, mockId: mock.id } } });
    }
  }
  // The exam must be one they hold: a SNAP student can't open a CAT mock, and the other way round.
  if (!(await examAccess(userId))[mock.exam as Exam]) throw new MockError(`The ${mock.exam} mocks aren't part of your plan yet.`);
  return db.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const again = await tx.mockAttempt.findUnique({ where: { userId_mockId: { userId, mockId: mock.id } } });
    if (again) return again;
    const bal = (await getBalances(tx, userId))[kind];
    if (!bal || bal.available < 1) throw new MockError(mock.exam === "XAT" ? "You have no XAT mock credits left." : mock.exam === "CAT" ? "You have no CAT mock credits left. Buy the CAT pack to take this mock." : mock.isTest ? "You need the SNAP test mock to take this one." : "You have no SNAP mock credits left. Buy a pack to take this mock.");
    // The credit is spent the moment the clock starts: reserve and consume in one step.
    await reserveCredit(tx, { userId, kind });
    await consumeCredit(tx, { userId, kind, reason: `${mock.exam} mock: ${mock.title}` });
    const startedAt = new Date();
    return tx.mockAttempt.create({ data: { userId, mockId: mock.id, startedAt, endsAt: new Date(startedAt.getTime() + mock.durationMin * 60_000) } });
  });
}

/** What the exam page needs. Never includes the answer key or the solutions. */
export async function loadExam(userId: string, slug: string, opts: { preview?: boolean } = {}) {
  const mock = await db.mock.findUnique({ where: { slug }, include: { sections: { orderBy: { sortOrder: "asc" }, include: { questions: { orderBy: { number: "asc" }, select: { id: true, number: true, stem: true, context: true, options: true, marks: true, negative: true, kind: true } } } } } });
  if (!mock || (!opts.preview && !isReleased(mock))) return null;
  const att = await db.mockAttempt.findUnique({ where: { userId_mockId: { userId, mockId: mock.id } }, include: { responses: true } });
  if (att && att.status === "IN_PROGRESS" && att.endsAt.getTime() + GRACE_MS < Date.now()) await finalizeAttempt(att.id);
  const fresh = att ? await db.mockAttempt.findUnique({ where: { id: att.id }, include: { responses: true } }) : null;
  return { mock, attempt: fresh };
}

export interface SaveInput { questionId: string; choice: number | null; /** What was typed, for a type-in-the-answer question. */ answerText?: string | null; marked: boolean; visited?: boolean; timeSecDelta?: number }

/** A typed answer is a number or a sequence of digits: digits, a sign, a decimal point and (for "1,200") commas. Nothing else is stored. */
export function cleanTita(raw: string | null | undefined): string | null {
  const t = (raw ?? "").trim().replace(/\s+/g, "");
  if (!t) return null;
  if (t.length > 20 || !/^[-+\u2212]?[\d.,]+$/.test(t)) throw new MockError("Type the answer as a number, like 36 or 2413.");
  return t;
}

/** Which section of a sectional paper is open for this attempt, and is this question allowed to be answered now? */
function sectionAllows(att: { startedAt: Date; part2At?: Date | null; sectionCuts?: Date[]; mock: { sectionMin: number | null; durationMin: number; lastPartMin: number | null; sections: { id: string }[] } }, sectionId: string, now = Date.now()): boolean {
  const idx = att.mock.sections.findIndex((x) => x.id === sectionId);
  if (att.mock.lastPartMin) return idx >= 0 && canSaveInParts(idx, att.mock.sections.length, att.startedAt.getTime(), att.mock.durationMin, att.mock.lastPartMin, att.part2At?.getTime() ?? null, now, GRACE_MS);
  if (!att.mock.sectionMin) return true;
  return idx >= 0 && canSaveInSection(idx, att.startedAt.getTime(), att.mock.sectionMin, att.mock.sections.length, now, GRACE_MS, (att.sectionCuts ?? []).map((d) => d.getTime()));
}

/** Saves one question's state. Refused once the deadline (plus a few seconds' grace) has passed, and, in a sectional paper, outside the open section. */
export async function saveResponse(userId: string, attemptId: string, input: SaveInput) {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { id: true, userId: true, status: true, startedAt: true, part2At: true, sectionCuts: true, endsAt: true, mockId: true, mock: { select: { sectionMin: true, durationMin: true, lastPartMin: true, sections: { select: { id: true }, orderBy: { sortOrder: "asc" } } } } } });
  if (!att || att.userId !== userId) throw new MockError("Attempt not found.");
  if (att.status !== "IN_PROGRESS" || att.endsAt.getTime() + GRACE_MS < Date.now()) throw new MockError("Time is up. The attempt has closed.");
  const q = await db.mockQuestion.findFirst({ where: { id: input.questionId, mockId: att.mockId }, select: { id: true, options: true, kind: true, sectionId: true } });
  if (!q) throw new MockError("Unknown question.");
  if (!sectionAllows(att, q.sectionId)) throw new MockError("That section is closed. You can only answer questions in the section that is open.");
  const tita = q.kind === "TITA";
  const choice = tita ? null : input.choice;
  const answerText = tita ? cleanTita(input.answerText) : null;
  if (choice !== null && (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length)) throw new MockError("Unknown option.");
  const delta = Math.max(0, Math.min(900, Math.round(input.timeSecDelta ?? 0)));
  const prev = await db.mockResponse.findUnique({ where: { attemptId_questionId: { attemptId, questionId: q.id } } });
  const before = tita ? prev?.answerText ?? null : prev?.choice ?? null;
  const after = tita ? answerText : choice;
  const changed = prev && before !== null && before !== after ? 1 : 0;
  await db.mockResponse.upsert({
    where: { attemptId_questionId: { attemptId, questionId: q.id } },
    create: { attemptId, questionId: q.id, choice, answerText, marked: input.marked, visited: true, timeSec: delta, changes: 0 },
    update: { choice, answerText, marked: input.marked, visited: true, timeSec: { increment: delta }, ...(changed ? { changes: { increment: 1 } } : {}) },
  });
}

/** Adds time spent on a question without touching the answer (used when the student moves away without saving). */
export async function addTime(userId: string, attemptId: string, questionId: string, timeSecDelta: number) {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true, startedAt: true, part2At: true, sectionCuts: true, endsAt: true, mockId: true, mock: { select: { sectionMin: true, durationMin: true, lastPartMin: true, sections: { select: { id: true }, orderBy: { sortOrder: "asc" } } } } } });
  if (!att || att.userId !== userId || att.status !== "IN_PROGRESS" || att.endsAt.getTime() + GRACE_MS < Date.now()) return;
  const q = await db.mockQuestion.findFirst({ where: { id: questionId, mockId: att.mockId }, select: { id: true, sectionId: true } });
  if (!q || !sectionAllows(att, q.sectionId)) return;
  const delta = Math.max(0, Math.min(900, Math.round(timeSecDelta)));
  await db.mockResponse.upsert({ where: { attemptId_questionId: { attemptId, questionId } }, create: { attemptId, questionId, choice: null, marked: false, visited: true, timeSec: delta }, update: { timeSec: { increment: delta } } });
}

/**
 * XAT: the student chooses to go on to General Knowledge before Part 1 has run out. Part 1 closes now and the GK clock starts now.
 * (When they don't, GK opens by itself at the end of Part 1.) Refused when the paper has no last part, or it is already open.
 */
export async function startLastPart(userId: string, attemptId: string): Promise<{ remainingMs: number }> {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, include: { mock: { select: { durationMin: true, lastPartMin: true } } } });
  if (!att || att.userId !== userId) throw new MockError("Attempt not found.");
  if (att.status !== "IN_PROGRESS") throw new MockError("The attempt has closed.");
  const last = att.mock.lastPartMin;
  if (!last) throw new MockError("This paper has no second part.");
  const now = Date.now();
  const natural = att.startedAt.getTime() + part1Ms(att.mock.durationMin, last);
  if (att.part2At || now >= natural) return { remainingMs: Math.max(0, att.endsAt.getTime() - now) }; // already open: nothing to change
  const endsAt = new Date(now + last * 60_000);
  await db.mockAttempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS", part2At: null }, data: { part2At: new Date(now), endsAt } });
  return { remainingMs: last * 60_000 };
}

/**
 * CAT: the student submits the open section before its time is up. It closes for good now, the next section opens now with its own
 * full time, and the paper ends that much earlier. Refused in the last section (that one is closed by submitting the exam) and in papers
 * without sections. Asked twice in a row, the second request is ignored so a double click can't skip a section the student never saw.
 */
export async function advanceSection(userId: string, attemptId: string): Promise<{ remainingMs: number }> {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, include: { mock: { select: { sectionMin: true, lastPartMin: true, sections: { select: { id: true }, orderBy: { sortOrder: "asc" } } } } } });
  if (!att || att.userId !== userId) throw new MockError("Attempt not found.");
  const secMin = att.mock.sectionMin;
  if (!secMin || att.mock.lastPartMin) throw new MockError("This paper has no sections to move through.");
  const now = Date.now();
  if (att.status !== "IN_PROGRESS" || att.endsAt.getTime() + GRACE_MS < now) throw new MockError("Time is up. The attempt has closed.");
  const n = att.mock.sections.length;
  const start = att.startedAt.getTime();
  const cuts = att.sectionCuts.map((d) => d.getTime());
  const cur = currentSectionIndex(start, secMin, n, now, cuts);
  if (cur >= n - 1) throw new MockError("This is the last section. Submit the exam when you are done.");
  const ends = sectionBoundaries(start, secMin, n, cuts);
  if (cur > 0 && now - ends[cur - 1] < 2_000) return { remainingMs: Math.max(0, att.endsAt.getTime() - now) }; // a section just opened: ignore a repeat click
  const full = [...ends.slice(0, cur), now];
  const endsAt = new Date(sectionBoundaries(start, secMin, n, full)[n - 1]);
  const moved = await db.mockAttempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS", sectionCuts: { equals: att.sectionCuts } }, data: { sectionCuts: full.map((ms) => new Date(ms)), endsAt } });
  if (moved.count === 0) { const again = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { endsAt: true } }); return { remainingMs: Math.max(0, (again?.endsAt ?? endsAt).getTime() - now) }; }
  return { remainingMs: endsAt.getTime() - now };
}

export async function recordTabSwitch(userId: string, attemptId: string) {
  await db.mockAttempt.updateMany({ where: { id: attemptId, userId, status: "IN_PROGRESS" }, data: { tabSwitches: { increment: 1 } } });
}

export async function submitAttempt(userId: string, attemptId: string) {
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { userId: true } });
  if (!att || att.userId !== userId) throw new MockError("Attempt not found.");
  await finalizeAttempt(attemptId);
}

export interface ResultView {
  attemptId: string; mock: { slug: string; title: string; exam: string; isTest: boolean; durationMin: number; sectionMin: number | null; lastPartMin: number | null }; submittedAt: Date | null; tabSwitches: number;
  analysis: Analysis;
  questions: { id: string; number: number; sectionName: string; topic: string | null; stem: string; context: unknown; options: string[]; correct: number; kind: "MCQ" | "TITA"; correctText: string | null; explanation: string | null; cohortCorrectPct: number | null; cohortN: number }[];
  cohort: { attempts: number; avgScore: number | null; percentile: number | null };
}

/** Everything the results page and the PDF need. Only for a closed attempt: the key and the solutions appear after you submit. */
export async function loadResult(userId: string, attemptId: string): Promise<ResultView | null> {
  const first = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, status: true, endsAt: true } });
  if (!first || first.userId !== userId) return null;
  if (first.status === "IN_PROGRESS") {
    if (first.endsAt.getTime() + GRACE_MS >= Date.now()) return null;
    await finalizeAttempt(attemptId);
  }
  const att = await db.mockAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: { mock: { include: { questions: { include: { section: true }, orderBy: { number: "asc" } } } }, responses: true } });
  const analysis = analyse(att.mock.questions.map(toQInfo), att.responses.map(toRInfo), att.mock.durationMin * 60, rulesOf(att.mock));
  // How everyone else did on each question, once enough people have taken it (never from one or two attempts).
  const others = await db.mockAttempt.findMany({ where: { mockId: att.mockId, status: "SUBMITTED", id: { not: attemptId } }, select: { score: true, responses: { select: { questionId: true, choice: true, answerText: true } } } });
  const key = new Map(att.mock.questions.map((q) => [q.id, q]));
  const tally = new Map<string, { n: number; right: number }>();
  for (const o of others) for (const r of o.responses) {
    const q = key.get(r.questionId);
    if (!q) continue;
    const tita = q.kind === "TITA";
    if (tita ? !r.answerText : r.choice === null) continue;
    const t = tally.get(r.questionId) ?? { n: 0, right: 0 };
    t.n++;
    if (tita ? titaCorrect(r.answerText, q.correctText) : r.choice === q.correct) t.right++;
    tally.set(r.questionId, t);
  }
  const scores = others.map((o) => o.score).filter((s): s is number => s !== null);
  return {
    attemptId, mock: { slug: att.mock.slug, title: att.mock.title, exam: att.mock.exam, isTest: att.mock.isTest, durationMin: att.mock.durationMin, sectionMin: att.mock.sectionMin, lastPartMin: att.mock.lastPartMin }, submittedAt: att.submittedAt, tabSwitches: att.tabSwitches, analysis,
    questions: att.mock.questions.map((q) => { const t = tally.get(q.id); return { id: q.id, number: q.number, sectionName: q.section.name, topic: q.topic, stem: q.stem, context: q.context, options: q.options, correct: q.correct, kind: q.kind === "TITA" ? ("TITA" as const) : ("MCQ" as const), correctText: q.correctText, explanation: q.explanation, cohortN: t?.n ?? 0, cohortCorrectPct: t && t.n >= MIN_COHORT_FOR_QUESTION_STATS ? Math.round((t.right / t.n) * 100) : null }; }),
    cohort: { attempts: others.length + 1, avgScore: scores.length >= 3 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : null, percentile: att.score === null ? null : percentile(att.score, scores) },
  };
}

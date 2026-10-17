import type { db as Db } from "@/lib/db";
import { analyse } from "@/lib/mock-analysis";
import { summariseProgress, type FinishedAttempt } from "@/lib/student-progress";
import { rulesOf, toQInfo, toRInfo } from "@/server/mocks";

type Client = typeof Db;

export interface MockRow {
  mockId: string; title: string; isTest: boolean;
  state: "not-started" | "in-progress" | "finished";
  attemptId?: string; startedAt?: string; endsAt?: string; submittedAt?: string;
  score?: number; maxScore?: number; pct?: number; accuracy?: number; correct?: number; wrong?: number; skipped?: number; timeUsedSec?: number; durationMin: number; tabSwitches?: number;
}
export interface ArchivedRow { id: string; mockTitle: string; score: number | null; submittedAt: string | null; reason: string; creditRestored: boolean; createdAt: string }

/** Every published mock with this student's attempt on it, plus their progress across the finished ones. */
export async function loadStudentMocks(db: Client, userId: string) {
  const [mocks, attempts, archived] = await Promise.all([
    db.mock.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ isTest: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true, title: true, isTest: true, durationMin: true } }),
    db.mockAttempt.findMany({ where: { userId }, include: { mock: { include: { questions: { include: { section: true }, orderBy: { number: "asc" } } } }, responses: true } }),
    db.mockAttemptArchive.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  const finished: FinishedAttempt[] = [];
  const rows: MockRow[] = mocks.map((m) => {
    const att = attempts.find((a) => a.mockId === m.id);
    const base = { mockId: m.id, title: m.title, isTest: m.isTest, durationMin: m.durationMin };
    if (!att) return { ...base, state: "not-started" as const };
    if (att.status !== "SUBMITTED") return { ...base, state: "in-progress" as const, attemptId: att.id, startedAt: att.startedAt.toISOString(), endsAt: att.endsAt.toISOString() };
    const a = analyse(att.mock.questions.map(toQInfo), att.responses.map(toRInfo), att.mock.durationMin * 60, rulesOf(att.mock));
    finished.push({ attemptId: att.id, title: m.title, isTest: m.isTest, at: (att.submittedAt ?? att.startedAt).toISOString(), analysis: a });
    return {
      ...base, state: "finished" as const, attemptId: att.id, startedAt: att.startedAt.toISOString(), submittedAt: att.submittedAt?.toISOString(),
      score: a.score, maxScore: a.maxScore, pct: a.maxScore > 0 ? Math.max(0, Math.round((a.score / a.maxScore) * 100)) : 0, accuracy: a.accuracy,
      correct: a.correct, wrong: a.wrong, skipped: a.skipped, timeUsedSec: a.timeUsedSec, tabSwitches: att.tabSwitches,
    };
  });
  const archivedRows: ArchivedRow[] = archived.map((x) => ({ id: x.id, mockTitle: x.mockTitle, score: x.score, submittedAt: x.submittedAt?.toISOString() ?? null, reason: x.reason, creditRestored: x.creditRestored, createdAt: x.createdAt.toISOString() }));
  return { rows, archived: archivedRows, summary: summariseProgress(finished) };
}

export interface FeedbackCard {
  id: string; at: string; kind: string; mentor: string; byLabel: string; overall: number; recommendation: string;
  scores: { name: string; value: number }[];
  strengths: string; weaknesses: string; redFlags: string | null; answerFraming: string | null; questionsToPrepare: string | null; privateNote: string | null;
}

/** Everything mentors have written about this student, newest first (session feedback and WAT/SOP reviews). */
export async function loadStudentFeedback(db: Client, userId: string, sessionLabel: (type: string, focus: string | null) => string): Promise<FeedbackCard[]> {
  const rows = await db.feedback.findMany({
    where: { OR: [{ session: { studentId: userId } }, { review: { studentId: userId } }] },
    orderBy: { submittedAt: "desc" }, take: 40,
    include: { mentor: { include: { user: { select: { name: true } } } }, session: { select: { type: true, focus: true } }, review: { select: { kind: true } } },
  });
  return rows.map((f) => ({
    id: f.id, at: f.submittedAt.toISOString(),
    kind: f.session ? sessionLabel(f.session.type, f.session.focus) : f.review ? `${f.review.kind} review` : "Feedback",
    mentor: (f.mentor.user.name ?? "Mentor").replace(/\s*\(demo.*?\)/, ""), byLabel: `by ${(f.mentor.user.name ?? "Mentor").replace(/\s*\(demo.*?\)/, "")}`, overall: f.overall, recommendation: String(f.recommendation),
    scores: Object.entries((f.scores ?? {}) as Record<string, number>).filter(([, v]) => typeof v === "number").map(([name, value]) => ({ name, value })),
    strengths: f.strengths, weaknesses: f.weaknesses, redFlags: f.redFlags, answerFraming: f.answerFraming, questionsToPrepare: f.questionsToPrepare, privateNote: f.privateNote,
  }));
}

/** The feedback one mentor has written, newest first, labelled with the student it was for. */
export async function loadMentorFeedback(db: Client, mentorId: string, sessionLabel: (type: string, focus: string | null) => string): Promise<FeedbackCard[]> {
  const rows = await db.feedback.findMany({
    where: { mentorId }, orderBy: { submittedAt: "desc" }, take: 40,
    include: { session: { select: { type: true, focus: true, student: { select: { name: true } } } }, review: { select: { kind: true, student: { select: { name: true } } } } },
  });
  return rows.map((f) => {
    const student = (f.session?.student?.name ?? f.review?.student?.name ?? "a student").replace(/\s*\(demo.*?\)/, "");
    return {
      id: f.id, at: f.submittedAt.toISOString(),
      kind: f.session ? sessionLabel(f.session.type, f.session.focus) : f.review ? `${f.review.kind} review` : "Feedback",
      mentor: student, byLabel: `for ${student}`, overall: f.overall, recommendation: String(f.recommendation),
      scores: Object.entries((f.scores ?? {}) as Record<string, number>).filter(([, v]) => typeof v === "number").map(([name, value]) => ({ name, value })),
      strengths: f.strengths, weaknesses: f.weaknesses, redFlags: f.redFlags, answerFraming: f.answerFraming, questionsToPrepare: f.questionsToPrepare, privateNote: f.privateNote,
    };
  });
}

/** Sessions a mentor completed in each of the last `weeks` weeks, oldest first, for a small bar chart. */
export async function loadMentorWeekly(db: Client, mentorId: string, weeks = 8, now: Date = new Date()): Promise<{ label: string; value: number; text: string }[]> {
  const WEEK = 7 * 86_400_000;
  const start = new Date(now.getTime() - weeks * WEEK);
  const rows = await db.session.findMany({ where: { mentorId, status: "COMPLETED", startsAt: { gte: start } }, select: { startsAt: true } });
  const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });
  return Array.from({ length: weeks }, (_, i) => {
    const from = start.getTime() + i * WEEK;
    const n = rows.filter((r) => r.startsAt && r.startsAt.getTime() >= from && r.startsAt.getTime() < from + WEEK).length;
    return { label: fmt.format(new Date(from + WEEK - 1)), value: n, text: String(n) };
  });
}

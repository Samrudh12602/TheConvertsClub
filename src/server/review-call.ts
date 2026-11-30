import { db } from "@/lib/db";
import { REVIEW_CALL_SLUG } from "@/lib/guidance";

/** One plain line about the mock a review call is for, e.g. "Review of SNAP 2026 Mock 3, scored 31 / 60 (52%)". Pure, for tests. */
export function describeReview(m: { title: string; score: number | null; max: number | null }): string {
  if (m.score === null || m.max === null || m.max === 0) return `Review of ${m.title}`;
  return `Review of ${m.title}, scored ${Number(m.score.toFixed(1))} / ${m.max} (${Math.round((m.score / m.max) * 100)}%)`;
}

/**
 * Which mock a student wants to go through: the one they finished most recently before they paid (they pay straight from its result page).
 * Returns null if they have no finished mock. Nothing is stored for this: the booking's note is filled in from it when they choose their times.
 */
export async function reviewContext(userId: string, paidAt: Date): Promise<string | null> {
  const pick = { id: true, score: true, mock: { select: { title: true, questions: { select: { marks: true } } } } } as const;
  const a = (await db.mockAttempt.findFirst({ where: { userId, status: "SUBMITTED", submittedAt: { lte: new Date(paidAt.getTime() + 60_000) } }, orderBy: { submittedAt: "desc" }, select: pick }))
    ?? (await db.mockAttempt.findFirst({ where: { userId, status: "SUBMITTED" }, orderBy: { submittedAt: "desc" }, select: pick }));
  if (!a) return null;
  return describeReview({ title: a.mock.title, score: a.score, max: a.mock.questions.reduce((n, q) => n + q.marks, 0) });
}

/** A paid review call the student has not had yet (not done, not cancelled): so the result page offers "pick your time" instead of selling a second one. */
export async function openReviewCall(userId: string): Promise<{ orderId: string } | null> {
  const orders = await db.order.findMany({ where: { userId, status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, product: { slug: REVIEW_CALL_SLUG } }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true } });
  if (orders.length === 0) return null;
  const done = await db.guidanceBooking.findMany({ where: { orderId: { in: orders.map((o) => o.id) }, status: { in: ["DONE", "CANCELLED"] } }, select: { orderId: true } });
  const finished = new Set(done.map((d) => d.orderId));
  const open = orders.find((o) => !finished.has(o.id));
  return open ? { orderId: open.id } : null;
}

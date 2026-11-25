import { db } from "@/lib/db";

/** The groups the Mailbox can send to besides typed addresses. Each is worked out from the database at the moment you send. */
export const GROUP_AUDIENCES = ["ALL_STUDENTS", "STUDENTS_NO_PURCHASE", "STUDENTS_NOT_STARTED", "STUDENTS_FREE_DONE", "ALL_MENTORS"] as const;
export type GroupAudience = (typeof GROUP_AUDIENCES)[number];

export interface AudienceUser { email: string; name: string | null }

/**
 * Who a group means right now. Real, active accounts only (no demo or .test addresses).
 *  - ALL_STUDENTS: every active student.
 *  - STUDENTS_NO_PURCHASE: students who have not paid for anything.
 *  - STUDENTS_NOT_STARTED: students who have not bought anything and never opened a mock.
 *  - STUDENTS_FREE_DONE: students who finished a free test mock and have not bought anything.
 *  - ALL_MENTORS: every active mentor.
 */
export async function audienceUsers(audience: GroupAudience): Promise<AudienceUser[]> {
  const role = audience === "ALL_MENTORS" ? "MENTOR" : "STUDENT";
  const users = await db.user.findMany({ where: { role, status: "ACTIVE", isDemo: false }, select: { id: true, email: true, name: true }, orderBy: { createdAt: "asc" } });
  let keep = users;
  if (audience !== "ALL_STUDENTS" && audience !== "ALL_MENTORS") {
    const paid = await db.order.findMany({ where: { status: { in: ["PAID", "PARTIALLY_REFUNDED"] } }, select: { userId: true, guestEmail: true } });
    const paidIds = new Set(paid.map((o) => o.userId).filter((x): x is string => Boolean(x)));
    const paidEmails = new Set(paid.map((o) => o.guestEmail.toLowerCase()));
    const bought = (u: { id: string; email: string }) => paidIds.has(u.id) || paidEmails.has(u.email.toLowerCase());
    keep = users.filter((u) => !bought(u));
    if (audience === "STUDENTS_NOT_STARTED") {
      const started = new Set((await db.mockAttempt.groupBy({ by: ["userId"] })).map((a) => a.userId));
      keep = keep.filter((u) => !started.has(u.id));
    } else if (audience === "STUDENTS_FREE_DONE") {
      const done = new Set((await db.mockAttempt.groupBy({ by: ["userId"], where: { status: "SUBMITTED", mock: { isTest: true } } })).map((a) => a.userId));
      keep = keep.filter((u) => done.has(u.id));
    }
  }
  return keep.filter((u) => !/\.test$/i.test(u.email)).map((u) => ({ email: u.email, name: u.name }));
}

/** One student in the Mailbox's "pick students" list. `tag` says where they are with us, so you can tell who to write to. */
export interface PickStudent { email: string; name: string | null; tag: "bought" | "free_done" | "started" | "new"; exams: string[] }

/** The students you can tick in the composer: real, active accounts, newest first. */
export async function pickableStudents(limit = 500): Promise<PickStudent[]> {
  const [users, paid, attempts] = await Promise.all([
    db.user.findMany({ where: { role: "STUDENT", status: "ACTIVE", isDemo: false }, select: { id: true, email: true, name: true, studentProfile: { select: { examsAppearing: true } } }, orderBy: { createdAt: "desc" }, take: limit }),
    db.order.findMany({ where: { status: { in: ["PAID", "PARTIALLY_REFUNDED"] } }, select: { userId: true, guestEmail: true } }),
    db.mockAttempt.findMany({ select: { userId: true, status: true, mock: { select: { isTest: true } } } }),
  ]);
  const paidIds = new Set(paid.map((o) => o.userId).filter((x): x is string => Boolean(x)));
  const paidEmails = new Set(paid.map((o) => o.guestEmail.toLowerCase()));
  const started = new Set(attempts.map((a) => a.userId));
  const freeDone = new Set(attempts.filter((a) => a.status === "SUBMITTED" && a.mock.isTest).map((a) => a.userId));
  return users.filter((u) => !/\.test$/i.test(u.email)).map((u) => ({
    email: u.email, name: u.name, exams: u.studentProfile?.examsAppearing ?? [],
    tag: paidIds.has(u.id) || paidEmails.has(u.email.toLowerCase()) ? "bought" : freeDone.has(u.id) ? "free_done" : started.has(u.id) ? "started" : "new",
  }));
}

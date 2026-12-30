import { db } from "@/lib/db";
import { fmtWhen } from "@/lib/format";
import { sessionTitle } from "@/lib/labels";
import { isCallType } from "@/lib/session-kind";
import { getSettings } from "@/lib/settings-db";
import { consumeCredit, lockUser, releaseCredit, sessionCreditKind } from "@/server/credits";
import { checkRecordingUrl, FeedbackError } from "@/server/feedback";
import { notify } from "@/server/notify";
import { alertOwner } from "@/server/owner-alerts";
import { accrualFor, serviceForSession, type RateTable } from "@/server/payroll";

/** Who is closing the call: the mentor who holds it, or an admin (who may close anyone's). */
export interface CallActor { mentorId?: string; isAdmin?: boolean; isDemo?: boolean }

type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];

async function openCall(tx: Tx, sessionId: string, actor: CallActor) {
  const s = await tx.session.findUnique({ where: { id: sessionId }, include: { mentor: { include: { user: true } }, student: true } });
  if (!s?.studentId || !s.student) throw new FeedbackError("Session not found.");
  if (!actor.isAdmin && s.mentorId !== actor.mentorId) throw new FeedbackError("Not your session.");
  if (actor.isAdmin && actor.isDemo && !s.student.isDemo) throw new FeedbackError("The demo admin can only work with demo data.");
  if (!isCallType(s.type)) throw new FeedbackError("Interviews and GDs are closed by submitting feedback.");
  if (s.status !== "CONFIRMED" && s.status !== "IN_PROGRESS") throw new FeedbackError("This call is already closed.");
  return { ...s, studentId: s.studentId, student: s.student };
}

/** A paid mentor closing their own call is worth one email to the owner; the owner closing one is not. */
async function tellOwner(s: Awaited<ReturnType<typeof openCall>>, actor: CallActor, outcome: string) {
  if (actor.isAdmin || !s.mentor || s.mentor.isAdminMentor) return;
  await alertOwner({
    title: `${outcome}: ${sessionTitle(s.type, s.focus)}, ${s.student.name ?? s.student.email}`,
    body: `${s.mentor.user.name ?? "A mentor"} marked the call with ${s.student.name ?? "a student"} as ${outcome.toLowerCase()}.`,
    href: `/admin/students/${s.studentId}`, isDemo: s.student.isDemo,
  });
}

/** The call happened: the credit is used and, for a paid mentor, their pay accrues. */
export async function markCallDone(sessionId: string, actor: CallActor, recordingLink?: string) {
  const settings = await getSettings();
  const rates = Object.fromEntries((await db.payRate.findMany()).map((r) => [`${r.tier}:${r.service}`, r.amountPaise])) as RateTable;
  const s = await db.$transaction(async (tx) => {
    const s = await openCall(tx, sessionId, actor);
    const service = serviceForSession(s.type);
    const paid = service && s.mentor && (!s.mentor.isAdminMentor || settings.adminAccrues) ? accrualFor(s.mentor.tier, service, rates) : null;
    const recordingUrl = checkRecordingUrl(recordingLink);
    // A mentor who is paid for the call shows that it happened, the same rule as for interviews. The admin vouches for it themselves.
    if (paid && !recordingUrl && !actor.isAdmin && !s.mentor!.isAdminMentor) throw new FeedbackError("Add the recording link: it's how we confirm the call took place.");
    await lockUser(tx, s.studentId);
    await tx.session.update({ where: { id: s.id }, data: { status: "COMPLETED", recordingUrl } });
    await consumeCredit(tx, { userId: s.studentId, kind: sessionCreditKind(s.type), sessionId: s.id });
    if (paid) await tx.payoutAccrual.create({ data: { mentorId: s.mentorId!, sessionId: s.id, service: service!, tierSnapshot: s.mentor!.tier, ...paid } });
    return s;
  });
  await tellOwner(s, actor, "Done");
}

/** The call did not happen: it closes and the credit goes back, so the student can book again. */
export async function markCallNotDone(sessionId: string, actor: CallActor, now = new Date()) {
  const s = await db.$transaction(async (tx) => {
    const s = await openCall(tx, sessionId, actor);
    if (s.startsAt && s.startsAt.getTime() > now.getTime()) throw new FeedbackError("The call hasn't started yet. Cancel it instead.");
    await lockUser(tx, s.studentId);
    await tx.session.update({ where: { id: s.id }, data: { status: "CANCELLED", cancelledAt: now } });
    await releaseCredit(tx, { userId: s.studentId, kind: sessionCreditKind(s.type), sessionId: s.id, reason: "Call did not happen" });
    return s;
  });
  await notify(s.studentId, { title: `Your ${sessionTitle(s.type, s.focus)} on ${s.startsAt ? fmtWhen(s.startsAt) : "that day"} didn't happen. Your credit is back.`, href: "/student/book" });
  await tellOwner(s, actor, "Not done");
}

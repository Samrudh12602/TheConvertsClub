import type { PiFocus, SessionType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings-db";
import { fmtWhen } from "@/lib/format";
import { sessionTitle } from "@/lib/labels";
import { secondChoice, secondNote, timesProblem } from "@/lib/request-times";
import { getBalances, lockUser, reserveCredit, sessionCreditKind } from "@/server/credits";
import { canReschedule, HOUR, isAdminOnly, needsSenior } from "@/server/scheduling";
import { BookingError, cancelSession } from "@/server/booking";
import { AdminError, assignSession, type Actor } from "@/server/admin";
import { icsAttachment } from "@/server/ics";
import { ensureMeetingUrl } from "@/server/meeting";
import { sendEmail } from "@/server/email";
import { notify } from "@/server/notify";
import { addToOwnerCalendar, alertOwner, who } from "@/server/owner-alerts";
import { audit } from "@/server/audit";

const either = (a: Date, b: Date | null) => (b ? `${fmtWhen(a)} or ${fmtWhen(b)}` : fmtWhen(a));

async function checked(firstIso: string, secondIso: string) {
  const s = await getSettings();
  const first = new Date(firstIso), second = new Date(secondIso);
  const problem = timesProblem(first, second, new Date(), s.minLeadHours);
  if (problem) throw new BookingError(problem, "POLICY");
  return { first, second };
}

/** Tells the student their request is in, and the admin that it is waiting. */
async function tell(sessionId: string, moved: boolean) {
  const s = await db.session.findUnique({ where: { id: sessionId }, include: { student: true } });
  if (!s?.startsAt || !s.student) return;
  const title = sessionTitle(s.type, s.focus);
  const second = secondChoice(s.notes);
  await sendEmail({ template: "booking_requested", to: s.student.email, vars: { session: title, when: either(s.startsAt, second) }, url: "/student/sessions" });
  await notify(s.student.id, { title: `Request received: ${title}`, href: `/student/sessions/${s.id}` });
  await alertOwner({
    title: `Approve: ${s.student.name ?? s.student.email}, ${title}`,
    body: `${who(s.student)} ${moved ? "asked to move" : "asked for"} a ${title}. Confirm one of the times, give it to a mentor, or suggest another.`,
    details: [{ k: "First choice", v: `${fmtWhen(s.startsAt)} IST` }, ...(second ? [{ k: "Second choice", v: `${fmtWhen(second)} IST` }] : [])],
    href: "/admin/scheduler", isDemo: s.student.isDemo,
  });
  const admins = await db.user.findMany({ where: { role: "ADMIN", status: "ACTIVE", isDemo: s.student.isDemo }, select: { id: true } });
  await Promise.all(admins.map((a) => notify(a.id, { title: `Approve ${title} for ${s.student!.name ?? "a student"}`, href: "/admin/scheduler" }, { email: false })));
}

/** A student asks for a session at one of two times. The credit is held until the admin answers. */
export async function requestSession(studentId: string, type: SessionType, focus: PiFocus | null, firstIso: string, secondIso: string) {
  const { first, second } = await checked(firstIso, secondIso);
  const session = await db.$transaction(async (tx) => {
    await lockUser(tx, studentId);
    const bal = (await getBalances(tx, studentId))[sessionCreditKind(type)];
    if (!bal || bal.available < 1) throw new BookingError("You have no credit left for this session type.", "NO_CREDIT");
    if (await tx.session.count({ where: { studentId, startsAt: { in: [first, second] }, status: { in: ["CONFIRMED", "REQUESTED"] } } })) throw new BookingError("You already have a session at one of those times.", "NOT_ALLOWED");
    const created = await tx.session.create({ data: { type, focus, studentId, startsAt: first, endsAt: new Date(first.getTime() + HOUR), status: "REQUESTED", notes: secondNote(second) } });
    await reserveCredit(tx, { userId: studentId, kind: sessionCreditKind(type), sessionId: created.id });
    return created;
  });
  await tell(session.id, false);
  return session;
}

/** A student asks to move a session: it goes back to waiting for approval, keeping the held credit. */
export async function moveRequest(studentId: string, sessionId: string, firstIso: string, secondIso: string) {
  const { first, second } = await checked(firstIso, secondIso);
  const settings = await getSettings();
  await db.$transaction(async (tx) => {
    await lockUser(tx, studentId);
    const s = await tx.session.findUnique({ where: { id: sessionId } });
    if (!s || s.studentId !== studentId || !s.startsAt) throw new BookingError("Session not found.", "NOT_FOUND");
    if (s.status !== "CONFIRMED" && s.status !== "REQUESTED") throw new BookingError("This session can't be moved.", "NOT_ALLOWED");
    if (s.type === "GD_BATCH" || s.type === "PANEL_PI") throw new BookingError("This session can't be moved. Message us if something has come up.", "NOT_ALLOWED");
    const confirmed = s.status === "CONFIRMED";
    if (confirmed && !canReschedule(s.startsAt, new Date(), settings.cancelNoticeHours, s.rescheduleCount, settings.maxReschedules)) throw new BookingError(`Rescheduling is free up to ${settings.cancelNoticeHours} hours before, and ${settings.maxReschedules} times per session.`, "POLICY");
    if (s.slotId) await tx.slot.update({ where: { id: s.slotId }, data: { status: "OPEN" } });
    await tx.session.update({ where: { id: s.id }, data: { startsAt: first, endsAt: new Date(first.getTime() + HOUR), status: "REQUESTED", notes: secondNote(second), slotId: null, mentorId: null, reminder24Sent: false, reminder1Sent: false, ...(confirmed ? { rescheduleCount: { increment: 1 } } : {}) } });
  });
  await tell(sessionId, true);
}

/** The admin agrees to one of the two times and says who takes it. */
export async function approveRequest(actor: Actor, sessionId: string, choice: 1 | 2, mentorId: string) {
  const s = await db.session.findUnique({ where: { id: sessionId }, include: { student: true } });
  if (!s?.startsAt || !s.student || s.status !== "REQUESTED") throw new AdminError("That request was already handled.");
  if (actor.isDemo && !s.student.isDemo) throw new AdminError("The demo admin can only work with demo data.");
  const at = choice === 2 ? secondChoice(s.notes) : s.startsAt;
  if (!at || at.getTime() <= Date.now()) throw new AdminError("That time has passed. Suggest another time instead.");
  const mentor = await db.mentorProfile.findUnique({ where: { id: mentorId }, include: { user: true } });
  if (!mentor || mentor.status !== "ACTIVE") throw new AdminError("That mentor isn't active.");
  const settings = await getSettings();
  if (isAdminOnly(s.type) && !mentor.isAdminMentor) throw new AdminError("That kind of session is only taken by you.");
  if (needsSenior(s.type, s.focus, settings.seniorRequiredFocuses) && mentor.tier !== "SENIOR") throw new AdminError("That focus needs a Senior mentor.");

  const endsAt = new Date(at.getTime() + HOUR);
  const before = { startsAt: s.startsAt, endsAt: s.endsAt };
  await db.session.update({ where: { id: s.id }, data: { startsAt: at, endsAt } });
  try {
    if (s.type === "PANEL_PI") {
      // A Panel PI is led by the admin; the two other panelists are picked afterwards on the same page.
      const slot = await db.slot.upsert({ where: { mentorId_startsAt: { mentorId, startsAt: at } }, update: { status: "BOOKED", heldById: null, heldUntil: null }, create: { mentorId, startsAt: at, endsAt, status: "BOOKED" } });
      await db.session.update({ where: { id: s.id }, data: { mentorId, slotId: slot.id, meetingUrl: mentor.meetingUrl, status: "CONFIRMED" } });
    } else {
      await assignSession(actor, s.id, mentorId);
    }
  } catch (e) {
    await db.session.update({ where: { id: s.id }, data: before });
    throw e;
  }

  const meetingUrl = await ensureMeetingUrl(s.id);
  const title = sessionTitle(s.type, s.focus);
  const when = fmtWhen(at);
  await sendEmail({
    template: "booking_confirmed", to: s.student.email, url: `/student/sessions/${s.id}`,
    vars: { session: title, when, deadline: fmtWhen(new Date(at.getTime() - settings.cancelNoticeHours * HOUR)) },
    details: [{ k: "Session", v: title }, { k: "When", v: `${when} IST` }],
    attachments: [icsAttachment({ uid: s.id, title: `${title} — The Converts Club`, startsAt: at, endsAt, url: meetingUrl })],
  });
  if (s.type === "PANEL_PI") {
    await notify(s.student.id, { title: `Your ${title} is confirmed for ${when}`, href: `/student/sessions/${s.id}` });
    await addToOwnerCalendar({ uid: `session-${s.id}`, title: `${title}: ${s.student.name ?? "student"}`, startsAt: at, endsAt, url: meetingUrl, description: `${title} with ${who(s.student)}`, isDemo: s.student.isDemo });
  }
  await audit({ actorId: actor.id, action: "session.request_approved", entity: "Session", entityId: s.id, after: { mentorId, at: at.toISOString(), choice } });
}

/** Neither time works: the request is closed, the credit goes back, and the student gets the admin's message. */
export async function declineRequest(actor: Actor, sessionId: string, message: string) {
  const s = await db.session.findUnique({ where: { id: sessionId }, include: { student: { select: { isDemo: true } } } });
  if (!s?.studentId || s.status !== "REQUESTED") throw new AdminError("That request was already handled.");
  if (actor.isDemo && !s.student?.isDemo) throw new AdminError("The demo admin can only work with demo data.");
  await cancelSession(s.studentId, sessionId, { byStaff: true, note: `${message.trim()} Your credit has been returned, so you can send a new request from Book a session.` });
  await audit({ actorId: actor.id, action: "session.request_declined", entity: "Session", entityId: sessionId, after: { message } });
}

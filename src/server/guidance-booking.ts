import type { GuidanceBookingStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { GUIDANCE_SLUGS, REVIEW_CALL_SLUG } from "@/lib/guidance";
import { isValidSlot, slotFull, withinWindow } from "@/lib/guidance-slots";
import { getSettings } from "@/lib/settings-db";
import { sendEmail, adminInbox } from "@/server/email";
import { notify } from "@/server/notify";
import { addToOwnerCalendar } from "@/server/owner-alerts";
import { reviewContext } from "@/server/review-call";

export class GuidanceError extends Error {}

const KIND_FOR_SLUG: Record<string, { kind: "TRIAL_GUIDANCE" | "STRATEGY_DIRECT"; minutes: number }> = {
  "guidance-call": { kind: "TRIAL_GUIDANCE", minutes: 30 },
  "strategy-call": { kind: "STRATEGY_DIRECT", minutes: 45 },
  [REVIEW_CALL_SLUG]: { kind: "TRIAL_GUIDANCE", minutes: 15 },
};

export interface GuidanceCall {
  orderId: string;
  product: string;
  minutes: number;
  paidAt: string;
  /** NEEDS_SLOTS means the student has not chosen yet. */
  status: GuidanceBookingStatus | "NEEDS_SLOTS";
  proposedSlots: string[];
  scheduledAt: string | null;
  zoomUrl: string | null;
  studentNote: string | null;
  adminNote: string | null;
}

const asSlots = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** A student's paid guidance and strategy calls, newest first, with where each one is in being scheduled. */
export async function listGuidanceCalls(userId: string): Promise<GuidanceCall[]> {
  const orders = await db.order.findMany({
    where: { userId, status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, product: { slug: { in: [...GUIDANCE_SLUGS] } } },
    orderBy: { createdAt: "desc" }, take: 20,
    select: { id: true, createdAt: true, product: { select: { name: true, slug: true } } },
  });
  if (orders.length === 0) return [];
  const bookings = await db.guidanceBooking.findMany({ where: { orderId: { in: orders.map((o) => o.id) } } });
  const by = new Map(bookings.map((b) => [b.orderId, b]));
  return orders.map((o) => {
    const b = by.get(o.id);
    return {
      orderId: o.id, product: o.product.name, minutes: KIND_FOR_SLUG[o.product.slug]?.minutes ?? 30, paidAt: o.createdAt.toISOString(),
      status: b?.status ?? "NEEDS_SLOTS", proposedSlots: asSlots(b?.proposedSlots),
      scheduledAt: b?.scheduledAt?.toISOString() ?? null, zoomUrl: b?.zoomUrl ?? null, studentNote: b?.studentNote ?? null, adminNote: b?.adminNote ?? null,
    };
  });
}

async function ownOrder(userId: string, orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, select: { id: true, userId: true, status: true, guestName: true, createdAt: true, product: { select: { name: true, slug: true } } } });
  if (!order || order.userId !== userId || !KIND_FOR_SLUG[order.product.slug] || !["PAID", "PARTIALLY_REFUNDED"].includes(order.status)) throw new GuidanceError("We couldn't find that call.");
  const existing = await db.guidanceBooking.findUnique({ where: { orderId } });
  if (existing && (existing.status === "DONE" || existing.status === "CANCELLED")) throw new GuidanceError("That call is already finished.");
  return { order, existing, meta: KIND_FOR_SLUG[order.product.slug] };
}

function parseSlots(raw: unknown, now: Date, min: number, max: number): Date[] {
  const arr = Array.isArray(raw) ? raw : [];
  const dates = arr.map((x) => new Date(String(x)));
  const uniq = [...new Map(dates.map((d) => [d.getTime(), d])).values()];
  if (uniq.length < min || uniq.length > max) throw new GuidanceError(min === max ? `Please choose exactly ${min} time windows.` : `Choose up to ${max} time windows.`);
  if (!uniq.every((d) => isValidSlot(d, now))) throw new GuidanceError("One of those times isn't available. Please pick again.");
  return uniq.sort((a, b) => a.getTime() - b.getTime());
}

const names = (order: { guestName: string }) => order.guestName.replace(/\s*\(demo.*?\)/, "");

async function tellAdmins(title: string, href: string) {
  const admins = await db.user.findMany({ where: { role: "ADMIN", status: "ACTIVE", isDemo: false }, select: { id: true } });
  for (const a of admins) await notify(a.id, { title, href });
}

/** The student chose their two windows. Replaces an earlier choice. */
export async function submitSlots(userId: string, orderId: string, raw: unknown, now = new Date()) {
  const { order, existing, meta } = await ownOrder(userId, orderId);
  const slots = parseSlots(raw, now, 2, 2);
  // A review call is about one mock: say which, so the owner sees it with the times (the student's own words are never overwritten).
  const about = order.product.slug === REVIEW_CALL_SLUG && !existing?.studentNote ? await reviewContext(userId, order.createdAt) : null;
  await db.guidanceBooking.upsert({
    where: { orderId },
    create: { orderId, userId, kind: meta.kind, durationMin: meta.minutes, status: "SLOTS_SENT", proposedSlots: slots.map((s) => s.toISOString()), ...(about ? { studentNote: about } : {}) },
    update: { status: "SLOTS_SENT", proposedSlots: slots.map((s) => s.toISOString()), scheduledAt: null, confirmedAt: null, ...(about ? { studentNote: about } : {}) },
  });
  const list = slots.map(slotFull).join("  and  ");
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true, isDemo: true } });
  if (user) await sendEmail({ template: "guidance_slots_received", to: user.email, url: "/student/guidance", vars: { package: order.product.name, slots: list } });
  const inbox = adminInbox();
  if (inbox && !user?.isDemo) await sendEmail({ template: "guidance_slots_admin", to: inbox, url: "/admin/inbox", vars: { student: names(order), product: order.product.name, slots: list }, details: [{ k: "Call", v: `${meta.minutes} minutes` }, ...((about ?? existing?.studentNote) ? [{ k: "About", v: (about ?? existing?.studentNote) as string }] : [])] });
  await tellAdmins(`${names(order)} chose times for their ${order.product.name}`, "/admin/inbox");
}

/** The admin sets the exact start. It has to sit inside one of the windows the student chose, unless they asked for a change. */
export async function adminSetTime(adminId: string, orderId: string, atIso: string, note: string | null, now = new Date()) {
  const order = await db.order.findUnique({ where: { id: orderId }, select: { id: true, userId: true, guestName: true, guestEmail: true, guestPhone: true, product: { select: { name: true, slug: true } } } });
  if (!order || !order.userId || !KIND_FOR_SLUG[order.product.slug]) throw new GuidanceError("That call wasn't found.");
  const meta = KIND_FOR_SLUG[order.product.slug];
  const existing = await db.guidanceBooking.findUnique({ where: { orderId } });
  if (existing && (existing.status === "DONE" || existing.status === "CANCELLED")) throw new GuidanceError("That call is already finished.");
  const at = new Date(atIso);
  if (Number.isNaN(at.getTime()) || at.getTime() < now.getTime() + 30 * 60_000) throw new GuidanceError("Pick a time at least half an hour from now.");
  if (existing?.status === "SLOTS_SENT") {
    const windows = asSlots(existing.proposedSlots).map((s) => new Date(s));
    if (!windows.some((w) => withinWindow(at, w))) throw new GuidanceError("That time is outside the windows they chose. Pick a time inside one of them, or ask them for new ones.");
  }
  const zoomUrl = (await getSettings()).guidanceZoomUrl;
  await db.guidanceBooking.upsert({
    where: { orderId },
    create: { orderId, userId: order.userId, kind: meta.kind, durationMin: meta.minutes, status: "TIME_SET", scheduledAt: at, zoomUrl, adminNote: note },
    update: { status: "TIME_SET", scheduledAt: at, zoomUrl, adminNote: note, confirmedAt: null, durationMin: meta.minutes },
  });
  const when = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).format(at) + " IST";
  const user = await db.user.findUnique({ where: { id: order.userId }, select: { email: true } });
  await sendEmail({
    template: "guidance_time_set", to: user?.email ?? order.guestEmail, url: "/student/guidance",
    vars: { package: order.product.name, when },
    details: [{ k: "Call", v: `${order.product.name} · ${meta.minutes} minutes` }, { k: "When", v: when }, { k: "Zoom link", v: zoomUrl }, ...(note ? [{ k: "Note", v: note }] : [])],
  });
  await notify(order.userId, { title: `Your ${order.product.name} is set for ${when}`, href: "/student/guidance" });
  const buyer = await db.user.findUnique({ where: { id: order.userId }, select: { name: true, email: true, phone: true, isDemo: true } });
  await addToOwnerCalendar({
    uid: `guidance-${orderId}`, title: `${order.product.name}: ${names(order)}`, startsAt: at, endsAt: new Date(at.getTime() + meta.minutes * 60_000),
    description: [`${order.product.name} (${meta.minutes} min) with ${names(order)}`, `Phone: ${order.guestPhone || buyer?.phone || "not given"}`, `Email: ${buyer?.email ?? order.guestEmail}`, note ? `Note: ${note}` : "", "Waiting for the student to confirm."].filter(Boolean).join("\n"),
    url: zoomUrl, status: "TENTATIVE", isDemo: buyer?.isDemo,
  });
  return { when };
}

/** The student agrees to the time the admin set. */
export async function confirmTime(userId: string, orderId: string) {
  const { order, existing } = await ownOrder(userId, orderId);
  if (!existing || existing.status !== "TIME_SET" || !existing.scheduledAt) throw new GuidanceError("There is no time to confirm yet.");
  await db.guidanceBooking.update({ where: { orderId }, data: { status: "CONFIRMED", confirmedAt: new Date() } });
  const when = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(existing.scheduledAt) + " IST";
  const inbox = adminInbox();
  const user = await db.user.findUnique({ where: { id: userId }, select: { isDemo: true } });
  if (inbox && !user?.isDemo) await sendEmail({ template: "guidance_confirmed_admin", to: inbox, url: "/admin/inbox", vars: { student: names(order), product: order.product.name, when } });
  await tellAdmins(`${names(order)} confirmed their ${order.product.name}, ${when}`, "/admin/inbox");
  await addToOwnerCalendar({
    uid: `guidance-${orderId}`, title: `${order.product.name}: ${names(order)} (confirmed)`, startsAt: existing.scheduledAt, endsAt: new Date(existing.scheduledAt.getTime() + existing.durationMin * 60_000),
    description: `Confirmed by ${names(order)}.`, url: existing.zoomUrl, status: "CONFIRMED", isDemo: user?.isDemo,
  });
}

/** The student wants something different. A note, and optionally up to two new windows. */
export async function suggestChange(userId: string, orderId: string, noteRaw: unknown, slotsRaw: unknown, now = new Date()) {
  const { order, existing, meta } = await ownOrder(userId, orderId);
  const note = String(noteRaw ?? "").trim().slice(0, 600);
  const slots = Array.isArray(slotsRaw) && slotsRaw.length ? parseSlots(slotsRaw, now, 1, 2) : [];
  if (!note && slots.length === 0) throw new GuidanceError("Write a short note or pick another time.");
  await db.guidanceBooking.upsert({
    where: { orderId },
    create: { orderId, userId, kind: meta.kind, durationMin: meta.minutes, status: "CHANGE_ASKED", studentNote: note || null, proposedSlots: slots.map((s) => s.toISOString()) },
    update: { status: "CHANGE_ASKED", studentNote: note || null, confirmedAt: null, ...(slots.length ? { proposedSlots: slots.map((s) => s.toISOString()) } : {}) },
  });
  const wanted = slots.length ? `Preferred: ${slots.map(slotFull).join("  or  ")}. ` : "";
  const body = `${wanted}${note ? `Their note: ${note}` : ""}`.trim();
  const inbox = adminInbox();
  const user = await db.user.findUnique({ where: { id: userId }, select: { isDemo: true } });
  if (inbox && !user?.isDemo) await sendEmail({ template: "guidance_change_admin", to: inbox, url: "/admin/inbox", vars: { student: names(order), product: order.product.name, note: body } });
  await tellAdmins(`${names(order)} asked to change their ${order.product.name}`, "/admin/inbox");
  void existing;
}

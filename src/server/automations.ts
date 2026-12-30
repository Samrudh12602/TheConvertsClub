import { CALL_TYPES } from "@/lib/session-kind";
import { db } from "@/lib/db";
import { CAT_ON, XAT_ADDON_SLUG, isCatProduct } from "@/lib/cat";
import { getSettings } from "@/lib/settings-db";
import { getProducts } from "@/lib/catalog";
import { appUrl } from "@/lib/env";
import { fmtTime, fmtWhen } from "@/lib/format";
import { sessionTitle } from "@/lib/labels";
import { formatPaise } from "@/lib/money";
import { FEATURED_SLUG, priceView } from "@/lib/pricing";
import { adminInbox, sendEmail } from "@/server/email";
import { createLoginLink } from "@/server/magic-link";
import { ensureMeetingUrl } from "@/server/meeting";
import { notify } from "@/server/notify";
import { FOLLOW_UP as FU } from "@/server/follow-up-plan";
import { followUpsEnabled } from "@/server/follow-up-switch";
import { holdingsFor, xatOfferSlugs } from "@/server/snap-offers";
import { HOUR } from "@/server/scheduling";

/**
 * Hands-off emails. Everything here is safe to run often and twice: each message leaves a marker (a notification whose
 * link carries `?n=<kind>&k=<key>`, or an EmailLog row) and is skipped if that marker already exists. No schema needed.
 * Real accounts only: demo and `.test` addresses never get mail.
 */

const first = (n?: string | null) => (n ?? "").replace(/\(.*?\)/g, "").trim().split(/\s+/)[0] || "there";
const isReal = (email: string) => !/\.test$/i.test(email);

const marked = (userId: string, kind: string, key: string) =>
  db.notification.findFirst({ where: { userId, href: { contains: `?n=${kind}&k=${key}` } }, select: { id: true } }).then(Boolean);

/* ------------------------------------------------ mentor session reminders */

/** 24h and 1h before each confirmed session, the mentor gets the student's profile and the meeting link. One per GD batch. Panel PI panelists get it too. */
export async function sendMentorReminders(now = new Date()) {
  const out = { m24: 0, m1: 0 };
  const windows = [
    { kind: "r24", template: "mentor_reminder_24h" as const, from: 1.5 * HOUR, to: 25 * HOUR, key: "m24" as const },
    { kind: "r1", template: "mentor_reminder_1h" as const, from: 0.15 * HOUR, to: 1.5 * HOUR, key: "m1" as const },
  ];
  type Sess = Awaited<ReturnType<typeof loadDue>>[number];
  const loadDue = (w: (typeof windows)[number]) => db.session.findMany({
    where: { status: "CONFIRMED", mentorId: { not: null }, startsAt: { gte: new Date(now.getTime() + w.from), lt: new Date(now.getTime() + w.to) }, mentor: { user: { isDemo: false, status: "ACTIVE" } } },
    include: { mentor: { include: { user: { select: { id: true, name: true, email: true } } } }, student: { include: { studentProfile: true } }, panelists: { include: { mentor: { include: { user: { select: { id: true, name: true, email: true } } } } } } },
    orderBy: { startsAt: "asc" },
  });
  const remind = async (w: (typeof windows)[number], s: Sess, who: { id: string; email: string }, key: string) => {
    if (!s.startsAt || !isReal(who.email)) return;
    if (await marked(who.id, w.kind, key)) return;
    // Mark first (an in-app notification doubles as the marker), so a second run can't send it again.
    const title = sessionTitle(s.type, s.focus);
    const student = s.type === "GD_BATCH" ? "your GD batch" : first(s.student?.name);
    await notify(who.id, { title: `${w.kind === "r24" ? "Tomorrow" : "In an hour"}: ${title} at ${fmtTime(s.startsAt)}`, href: `/mentor/sessions/${s.id}?n=${w.kind}&k=${key}` });
    const p = s.student?.studentProfile;
    const details = s.type === "GD_BATCH" ? undefined : [
      { k: "Student", v: s.student?.name ?? "—" },
      { k: "When", v: `${fmtWhen(s.startsAt)} IST` },
      ...(s.type === "PANEL_PI" ? [{ k: "Panel", v: [s.mentor?.user.name, ...s.panelists.map((x) => x.mentor.user.name)].filter(Boolean).join(", ") }] : []),
      ...(p?.college ? [{ k: "College", v: p.college }] : []),
      ...(p?.targetInstitutes?.length ? [{ k: "Targets", v: p.targetInstitutes.join(", ") }] : []),
      ...(p?.weakAreas?.length ? [{ k: "Weak areas", v: p.weakAreas.join(", ") }] : []),
    ];
    const url = w.kind === "r1" ? (await ensureMeetingUrl(s.id)) ?? `/mentor/sessions/${s.id}` : `/mentor/sessions/${s.id}`;
    await sendEmail({ template: w.template, to: who.email, url, details, vars: { session: title, student, time: fmtTime(s.startsAt) } });
    out[w.key]++;
  };
  for (const w of windows) {
    for (const s of await loadDue(w)) {
      if (!s.mentor) continue;
      await remind(w, s, s.mentor.user, s.gdBatchId ?? s.id);
      for (const p of s.panelists.filter((x) => x.status === "ACCEPTED")) await remind(w, s, p.mentor.user, `${s.id}-${p.mentorId}`);
    }
  }
  return out;
}

/* --------------------------------------------------- mentor feedback chaser */

/** Which reminder a session is due: a nudge from 12h, "overdue" once the window passes, "esc" a day after that. */
export function feedbackStage(hoursSinceStart: number, dueHours: number): "none" | "nudge" | "late" | "esc" {
  if (hoursSinceStart < 12) return "none";
  if (hoursSinceStart >= dueHours + 24) return "esc";
  if (hoursSinceStart >= dueHours) return "late";
  return "nudge";
}

/**
 * After a session: a nudge 12 hours in, a firm one when the due time passes, and a final one a day later that also tells
 * the owner. Only the last step reaches the owner, and only once per session, so a late mentor costs one email, not ten.
 */
export async function chaseMentorFeedback(now = new Date()) {
  const settings = await getSettings();
  const out = { reminded: 0, overdue: 0, escalated: 0 };
  const sessions = await db.session.findMany({
    where: { status: "CONFIRMED", type: { notIn: CALL_TYPES }, feedback: null, mentorId: { not: null }, startsAt: { lt: new Date(now.getTime() - 12 * HOUR), gt: new Date(now.getTime() - 14 * 24 * HOUR) }, mentor: { isAdminMentor: false, user: { isDemo: false, status: "ACTIVE" } } },
    include: { mentor: { include: { user: { select: { id: true, name: true, email: true } } } }, student: { select: { name: true } } },
    orderBy: { startsAt: "asc" },
  });
  const escalated: { mentor: string; student: string; session: string; hours: number }[] = [];
  for (const s of sessions) {
    if (!s.mentor || !s.startsAt || !isReal(s.mentor.user.email)) continue;
    const ageH = (now.getTime() - s.startsAt.getTime()) / HOUR;
    const dueH = settings.feedbackDueHours;
    const stage = feedbackStage(ageH, dueH);
    const title = sessionTitle(s.type, s.focus);
    const student = s.type === "GD_BATCH" ? "your GD batch" : first(s.student?.name);
    const mentor = s.mentor.user;
    const vars = { session: title, student, due: fmtWhen(new Date(s.startsAt.getTime() + dueH * HOUR)) };
    const href = (n: string) => `/mentor/feedback/${s.id}?n=${n}&k=${s.id}`;
    if (stage === "nudge" && !(await marked(mentor.id, "fb12", s.id))) {
      await notify(mentor.id, { title: `Feedback pending: ${student}, ${title}`, href: href("fb12") });
      await sendEmail({ template: "mentor_feedback_reminder", to: mentor.email, url: `/mentor/feedback/${s.id}`, vars });
      out.reminded++;
    } else if (stage === "late" && !(await marked(mentor.id, "fbdue", s.id))) {
      await notify(mentor.id, { title: `Overdue: feedback for ${student}`, href: href("fbdue") });
      await sendEmail({ template: "mentor_feedback_overdue", to: mentor.email, url: `/mentor/feedback/${s.id}`, vars });
      out.overdue++;
    } else if (stage === "esc" && !(await marked(mentor.id, "fbesc", s.id))) {
      await notify(mentor.id, { title: `Final reminder: feedback for ${student}`, href: href("fbesc") });
      await sendEmail({ template: "mentor_feedback_escalated", to: mentor.email, url: `/mentor/feedback/${s.id}`, vars });
      escalated.push({ mentor: mentor.name ?? mentor.email, student: s.student?.name ?? "GD batch", session: title, hours: Math.round(ageH - dueH) });
      out.escalated++;
    }
  }
  const to = adminInbox();
  if (to && escalated.length) {
    await sendEmail({ template: "admin_escalation", to, url: "/admin/inbox", vars: { count: escalated.length }, details: escalated.slice(0, 12).map((e) => ({ k: e.mentor, v: `${e.student} · ${e.session} · ${e.hours}h late` })) });
  }
  return out;
}

/* -------------------------------------------------- trial -> full follow-up */

/** Two days after a paid trial, one email: what to do next, the flagship plan and any open early-bird seats. Once per person. */
export async function trialFollowUps(now = new Date()) {
  const out = { sent: 0 };
  const orders = await db.order.findMany({
    where: { status: "PAID", product: { slug: { startsWith: "trial-" } }, createdAt: { lt: new Date(now.getTime() - 2 * 24 * HOUR), gt: new Date(now.getTime() - 14 * 24 * HOUR) } },
    include: { product: { select: { name: true } }, user: { select: { isDemo: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (!orders.length) return out;
  const products = await getProducts();
  const flagship = products.find((p) => p.slug === FEATURED_SLUG);
  const early = products.filter((p) => p.earlyBird && p.earlyBird.seatsLeft > 0 && p.withAdmin && !p.slug.startsWith("trial-"));
  for (const o of orders) {
    const email = o.guestEmail.toLowerCase();
    if (o.user?.isDemo || !isReal(email)) continue;
    if (await db.emailLog.findFirst({ where: { template: "trial_followup", recipient: { equals: email, mode: "insensitive" } }, select: { id: true } })) continue;
    // Already moved on to a full plan or any other paid product? Then this email would just be noise.
    const bought = await db.order.count({ where: { status: "PAID", guestEmail: { equals: email, mode: "insensitive" }, product: { slug: { not: { startsWith: "trial-" } } } } });
    if (bought > 0) continue;
    const details = [
      ...(flagship ? [{ k: flagship.name, v: `${formatPaise(priceView(flagship).payablePaise)} · ${flagship.includes.slice(0, 2).join(", ")}` }] : []),
      ...early.map((p) => ({ k: `${p.name} (launch price)`, v: `${formatPaise(priceView(p).payablePaise)} · ${p.earlyBird!.seatsLeft} seats left` })),
    ];
    const r = await sendEmail({ template: "trial_followup", to: o.guestEmail, url: `/checkout?product=${FEATURED_SLUG}`, details, vars: { name: first(o.guestName), trial: o.product.name.toLowerCase() } });
    if (r.status === "SENT") out.sent++;
  }
  return out;
}

/* ------------------------------------------------ free mock pitch */

/** Every mock pack on sale, with the exam they just did listed first. Pure, for tests. */
export function orderPacks<T extends { slug: string }>(packs: T[], exam: string): T[] {
  const key = exam.toLowerCase();
  return [...packs].sort((a, b) => Number(b.slug.includes(key)) - Number(a.slug.includes(key)));
}

/** The mock packs on sale right now (nothing switched off in Admin > Products), as email rows: name, price and any launch-price seats left. */
export function packRows(products: Awaited<ReturnType<typeof getProducts>>, exam: string): { k: string; v: string }[] {
  const live = products.filter((p) => !p.enrolledOnly && /^(snap|xat|cat)-(mocks|.*bundle)/.test(p.slug) && (CAT_ON || !isCatProduct(p.slug)));
  return orderPacks(live, exam).map((p) => {
    const seats = p.earlyBird && p.earlyBird.seatsLeft > 0 ? ` · launch price, ${p.earlyBird.seatsLeft} seat${p.earlyBird.seatsLeft === 1 ? "" : "s"} left` : "";
    return { k: p.name, v: `${formatPaise(priceView(p).payablePaise)}${seats}` };
  });
}

/** Whether this person has already been pitched after their free mock for this exam (an in-app marker, or an earlier pitch email that names the exam). */
async function pitchedFor(userId: string, email: string, exam: string): Promise<boolean> {
  if (await marked(userId, "pitch", exam)) return true;
  return Boolean(await db.emailLog.findFirst({ where: { template: "free_mock_pack", recipient: { equals: email, mode: "insensitive" }, subject: { contains: `free ${exam} mock` } }, select: { id: true } }));
}

/**
 * The pitch after a free mock: the moment a student sees the result of their free test mock, they are emailed their score and every pack on
 * sale, the exam they just did first. Once per person per exam; skipped for anyone who has bought, for demo accounts and while the Follow-ups
 * switch is off. Safe to call on every view of the result page, and from the daily job for anyone who never opened it. Never throws.
 */
export async function sendFreeMockPitch(attemptId: string): Promise<{ sent: boolean; why?: string }> {
  try {
    if (!(await followUpsEnabled())) return { sent: false, why: "paused" };
    const a = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { status: true, score: true, mock: { select: { exam: true, isTest: true, title: true, questions: { select: { marks: true } } } }, user: { select: { id: true, name: true, email: true, role: true, status: true, isDemo: true } } } });
    if (!a || a.status !== "SUBMITTED" || !a.mock.isTest) return { sent: false, why: "not a finished free mock" };
    const u = a.user;
    if (u.role !== "STUDENT" || u.status !== "ACTIVE" || u.isDemo || !isReal(u.email)) return { sent: false, why: "not a real student" };
    const exam = a.mock.exam;
    if (await db.order.count({ where: { status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, OR: [{ userId: u.id }, { guestEmail: { equals: u.email, mode: "insensitive" } }] } })) return { sent: false, why: "already a customer" };
    if (await pitchedFor(u.id, u.email, exam)) return { sent: false, why: "already pitched" };
    // Mark first (an in-app note doubles as the marker) so a second view of the page cannot send it again.
    await notify(u.id, { title: `Your next step after the free ${exam} mock`, body: "See every pack and pick one.", href: `/packages?n=pitch&k=${exam}` });
    const max = a.mock.questions.reduce((n, q) => n + q.marks, 0);
    const score = a.score !== null && max > 0 ? [{ k: `Your free ${exam} mock`, v: `${Number(a.score.toFixed(1))} / ${max}` }] : [];
    const r = await sendEmail({ template: "free_mock_pack", to: u.email, url: "/packages", details: [...score, ...packRows(await getProducts(), exam)], vars: { name: first(u.name), exam } });
    return { sent: r.status === "SENT" };
  } catch (e) {
    console.error("free mock pitch failed", e);
    return { sent: false, why: "error" };
  }
}

/* ------------------------------------------------- free mock follow-ups */

/**
 * One-time emails for people on the free test mock, so a sign-up is not left to go cold:
 *   1. signed up 3+ hours ago and has not opened any mock; a last reminder about 2 days after that email,
 *   2. started a free mock and never submitted it (its time ran out 2+ hours ago),
 *   3. finished a free mock a day or more ago and has not bought anything; one more note about 3.5 days after that.
 * Anyone who has already bought is left alone. Each email goes to a person once. Real students only.
 */
export async function freeMockFollowUps(now = new Date(), opts: { dryRun?: boolean } = {}) {
  const out = { start: 0, start2: 0, unfinished: 0, pack: 0, pack2: 0, would: [] as string[] };
  // A dry run only lists who would get an email.
  const send = async (a: Parameters<typeof sendEmail>[0]): Promise<{ status: string }> => { if (!opts.dryRun) return sendEmail(a); out.would.push(`${a.template} -> ${a.to}`); return { status: "SENT" }; };
  type Tpl = "free_mock_start" | "free_mock_start_2" | "free_mock_unfinished" | "free_mock_pack" | "free_mock_pack_2";
  /** When this person was last sent the template, or null if never. */
  const sentAt = (template: Tpl, email: string) =>
    db.emailLog.findFirst({ where: { template, recipient: { equals: email, mode: "insensitive" } }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }).then((r) => r?.createdAt ?? null);
  const never = async (template: Tpl, email: string) => (await sentAt(template, email)) === null;
  const ago = (d: Date) => now.getTime() - d.getTime();
  const hasBought = (userId: string, email: string) => db.order.count({ where: { status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, OR: [{ userId }, { guestEmail: { equals: email, mode: "insensitive" } }] } }).then((n) => n > 0);

  // 1. Signed up, never started. The first email goes in the first 5 days; a last reminder follows about 2 days after it.
  const fresh = await db.user.findMany({ where: { role: "STUDENT", status: "ACTIVE", isDemo: false, createdAt: { lt: new Date(now.getTime() - FU.startAfterH * HOUR), gt: new Date(now.getTime() - (FU.startWindowDays + 3) * 24 * HOUR) } }, select: { id: true, name: true, email: true, createdAt: true }, orderBy: { createdAt: "asc" }, take: 80 });
  for (const u of fresh) {
    if (!isReal(u.email)) continue;
    const first1 = await sentAt("free_mock_start", u.email);
    const template = first1 === null ? (ago(u.createdAt) < FU.startWindowDays * 24 * HOUR ? "free_mock_start" : null) : ago(first1) >= FU.start2AfterH * HOUR && (await never("free_mock_start_2", u.email)) ? "free_mock_start_2" : null;
    if (!template) continue;
    if ((await db.mockAttempt.count({ where: { userId: u.id } })) > 0 || (await hasBought(u.id, u.email))) continue;
    // They may never have opened their first login link, so this one carries a fresh link of its own (one-use and non-expiring until they have logged in once).
    const url = opts.dryRun ? "/student" : await createLoginLink(u.email, "/student");
    const r = await send({ template, to: u.email, url, vars: { name: first(u.name) } });
    if (r.status === "SENT") out[template === "free_mock_start" ? "start" : "start2"]++;
  }

  // 2. Started a free mock and left it.
  const left = await db.mockAttempt.findMany({ where: { status: "IN_PROGRESS", endsAt: { lt: new Date(now.getTime() - FU.unfinishedAfterH * HOUR), gt: new Date(now.getTime() - FU.unfinishedWindowDays * 24 * HOUR) }, mock: { isTest: true }, user: { role: "STUDENT", status: "ACTIVE", isDemo: false } }, select: { user: { select: { id: true, name: true, email: true } }, mock: { select: { exam: true } } }, orderBy: { endsAt: "asc" }, take: 60 });
  for (const a of left) {
    const u = a.user;
    if (!isReal(u.email) || !(await never("free_mock_unfinished", u.email)) || (await hasBought(u.id, u.email))) continue;
    const r = await send({ template: "free_mock_unfinished", to: u.email, url: "/student/mocks", vars: { name: first(u.name), exam: a.mock.exam } });
    if (r.status === "SENT") out.unfinished++;
  }

  // 3. Finished a free mock, has not bought. The pitch normally goes the moment they see their result (see sendFreeMockPitch); this catches anyone who
  //    never opened it, within 6 days of finishing. One more note follows about 3.5 days after the pitch.
  const done = await db.mockAttempt.findMany({ where: { status: "SUBMITTED", submittedAt: { lt: new Date(now.getTime() - FU.packAfterH * HOUR), gt: new Date(now.getTime() - (FU.packWindowDays + 4) * 24 * HOUR) }, mock: { isTest: true }, user: { role: "STUDENT", status: "ACTIVE", isDemo: false } }, select: { id: true, submittedAt: true, user: { select: { id: true, name: true, email: true } }, mock: { select: { exam: true } } }, orderBy: { submittedAt: "asc" }, take: 80 });
  if (done.length) {
    const products = await getProducts();
    for (const a of done) {
      const u = a.user;
      if (!isReal(u.email) || (await hasBought(u.id, u.email))) continue;
      const examPitched = await pitchedFor(u.id, u.email, a.mock.exam);
      if (!examPitched && a.submittedAt && ago(a.submittedAt) < FU.packWindowDays * 24 * HOUR) {
        if (opts.dryRun) { out.would.push(`free_mock_pack -> ${u.email}`); out.pack++; continue; }
        if ((await sendFreeMockPitch(a.id)).sent) out.pack++;
        continue;
      }
      const packSent = await sentAt("free_mock_pack", u.email);
      if (packSent !== null && ago(packSent) >= FU.pack2AfterH * HOUR && (await never("free_mock_pack_2", u.email))) {
        const r = await send({ template: "free_mock_pack_2", to: u.email, url: "/packages", details: packRows(products, a.mock.exam), vars: { name: first(u.name), exam: a.mock.exam } });
        if (r.status === "SENT") out.pack2++;
      }
    }
  }
  return out;
}

/* --------------------------------------------------- SNAP buyer -> XAT */

/**
 * Someone who bought SNAP mocks and has no XAT gets one email, 5 to 21 days after buying: the XAT range at their returning-student price.
 * Only the people the dashboard would show that add-on to (the same rule), once each, real students only.
 */
export async function xatCrossSell(now = new Date(), opts: { dryRun?: boolean } = {}) {
  const out = { sent: 0, would: [] as string[] };
  const orders = await db.order.findMany({
    where: { status: "PAID", userId: { not: null }, product: { slug: { startsWith: "snap-" } }, createdAt: { lt: new Date(now.getTime() - 5 * 24 * HOUR), gt: new Date(now.getTime() - 21 * 24 * HOUR) }, user: { role: "STUDENT", status: "ACTIVE", isDemo: false } },
    select: { userId: true, user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: "asc" },
    take: 80,
  });
  if (!orders.length) return out;
  const addon = (await getProducts()).find((p) => p.slug === XAT_ADDON_SLUG);
  if (!addon) return out; // the add-on is switched off in Admin > Products: nothing to sell
  const seen = new Set<string>();
  for (const o of orders) {
    const u = o.user;
    if (!u || seen.has(u.id)) continue;
    seen.add(u.id);
    if (!isReal(u.email)) continue;
    if (await db.emailLog.findFirst({ where: { template: "crosssell_xat", recipient: { equals: u.email, mode: "insensitive" } }, select: { id: true } })) continue;
    const h = await holdingsFor(db, u.id);
    if (!xatOfferSlugs(h).includes(XAT_ADDON_SLUG)) continue; // already has XAT, or holds no exam this add-on is for
    const pv = priceView(addon);
    const details = [{ k: addon.name, v: `${formatPaise(pv.payablePaise)}${addon.earlyBird && addon.earlyBird.seatsLeft > 0 ? ` · launch price, ${addon.earlyBird.seatsLeft} seat${addon.earlyBird.seatsLeft === 1 ? "" : "s"} left` : ""}` }];
    if (opts.dryRun) { out.would.push(`crosssell_xat -> ${u.email}`); continue; }
    const r = await sendEmail({ template: "crosssell_xat", to: u.email, url: `/checkout?product=${XAT_ADDON_SLUG}`, details, vars: { name: first(u.name) } });
    if (r.status === "SENT") out.sent++;
  }
  return out;
}

/* --------------------------------------------------- abandoned checkout */

/** Someone opened payment an hour or more ago and never finished: one friendly email with their cart, once per 3 days. */
export async function abandonedCheckouts(now = new Date()) {
  const out = { sent: 0 };
  const orders = await db.order.findMany({
    where: { status: "CREATED", createdAt: { lt: new Date(now.getTime() - 1 * HOUR), gt: new Date(now.getTime() - 24 * HOUR) }, razorpayOrderId: { not: null } },
    include: { product: { select: { name: true, slug: true } }, user: { select: { isDemo: true } } },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  for (const o of orders) {
    const email = o.guestEmail.toLowerCase();
    if (o.user?.isDemo || !isReal(email)) continue;
    const recent = new Date(now.getTime() - 3 * 24 * HOUR);
    if (await db.emailLog.findFirst({ where: { template: "abandoned_checkout", recipient: { equals: email, mode: "insensitive" }, createdAt: { gte: recent } }, select: { id: true } })) continue;
    // They came back and paid (for this or anything else) since? Leave them alone.
    if (await db.order.count({ where: { status: "PAID", guestEmail: { equals: email, mode: "insensitive" }, createdAt: { gte: o.createdAt } } })) continue;
    await sendEmail({ template: "abandoned_checkout", to: o.guestEmail, url: `/checkout?product=${o.product.slug}`, details: [{ k: "In your cart", v: o.product.name }, { k: "Price", v: formatPaise(o.amountPaise) }], vars: { product: o.product.name } });
    out.sent++;
  }
  return out;
}

/* ----------------------------------------------------------- weekly digest */

export async function weeklyDigestData(now = new Date()) {
  const wk = 7 * 24 * HOUR;
  const since = new Date(now.getTime() - wk), prevSince = new Date(now.getTime() - 2 * wk);
  const paid = { status: "PAID" as const, user: { isDemo: false } };
  const [rev, prevRev, orders, completed, openSlots, unassigned, applications, trialOrders, failed] = await Promise.all([
    db.order.aggregate({ where: { ...paid, createdAt: { gte: since } }, _sum: { amountPaise: true } }),
    db.order.aggregate({ where: { ...paid, createdAt: { gte: prevSince, lt: since } }, _sum: { amountPaise: true } }),
    db.order.count({ where: { ...paid, createdAt: { gte: since } } }),
    db.session.count({ where: { status: "COMPLETED", student: { isDemo: false }, startsAt: { gte: since } } }),
    db.slot.count({ where: { status: "OPEN", startsAt: { gt: now, lt: new Date(now.getTime() + wk) }, mentor: { user: { isDemo: false } } } }),
    db.session.count({ where: { status: { in: ["CONFIRMED", "REQUESTED"] }, mentorId: null, startsAt: { gt: now }, student: { isDemo: false } } }),
    db.mentorApplication.count({ where: { stage: { in: ["NEW", "SCREENING", "TRIAL_MOCK"] } } }),
    db.order.findMany({ where: { status: "PAID", product: { slug: { startsWith: "trial-" } }, user: { isDemo: false } }, select: { guestEmail: true, createdAt: true } }),
    db.order.count({ where: { status: "FAILED", createdAt: { gte: since } } }),
  ]);
  const settings = await getSettings();
  const overdue = await db.session.count({ where: { status: "CONFIRMED", type: { notIn: CALL_TYPES }, feedback: null, startsAt: { lt: new Date(now.getTime() - settings.feedbackDueHours * HOUR) }, student: { isDemo: false }, mentor: { isAdminMentor: false } } });
  const trialsThisWeek = trialOrders.filter((t) => t.createdAt >= since).length;
  const emails = [...new Set(trialOrders.map((t) => t.guestEmail.toLowerCase()))];
  let converted = 0;
  for (const e of emails) {
    if (await db.order.count({ where: { status: "PAID", guestEmail: { equals: e, mode: "insensitive" }, product: { slug: { not: { startsWith: "trial-" } } } } })) converted++;
  }
  return { revenue: rev._sum.amountPaise ?? 0, prevRevenue: prevRev._sum.amountPaise ?? 0, orders, completed, openSlots, unassigned, applications, overdue, failed, trialsThisWeek, trialBuyers: emails.length, trialConverted: converted };
}

export async function sendWeeklyDigest(now = new Date()) {
  const to = adminInbox();
  if (!to) return { sent: false, reason: "no ADMIN_EMAIL" };
  const d = await weeklyDigestData(now);
  const delta = d.prevRevenue > 0 ? Math.round(((d.revenue - d.prevRevenue) / d.prevRevenue) * 100) : null;
  const details = [
    { k: "Revenue", v: `${formatPaise(d.revenue)} from ${d.orders} order${d.orders === 1 ? "" : "s"}${delta !== null ? ` (${delta >= 0 ? "+" : ""}${delta}% vs last week)` : ""}` },
    { k: "Sessions completed", v: String(d.completed) },
    { k: "Open slots, next 7 days", v: String(d.openSlots) },
    { k: "Trial sign-ups", v: `${d.trialsThisWeek} this week · ${d.trialConverted} of ${d.trialBuyers} trial buyers went on to buy` },
    { k: "Needs you", v: `${d.overdue} feedback overdue · ${d.unassigned} unassigned · ${d.applications} applications · ${d.failed} failed payments` },
  ];
  const r = await sendEmail({ template: "admin_digest", to, url: `${appUrl()}/admin/inbox`, details, vars: { revenue: formatPaise(d.revenue) } });
  return { sent: r.status === "SENT", status: r.status };
}

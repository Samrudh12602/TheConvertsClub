import { db } from "@/lib/db";
import { CREDIT_LABEL, SESSION_STATUS, sessionTitle } from "@/lib/labels";
import { formatPaise } from "@/lib/money";
import { loadStudentMocks } from "@/server/student-detail";

export type TimelineKind = "account" | "mock" | "payment" | "service" | "email" | "chat";
type Tone = "green" | "amber" | "indigo" | "stone" | "oxblood";
export interface TimelineEvent { at: Date; kind: TimelineKind; title: string; detail?: string; tone: Tone }

export const KIND_LABEL: Record<TimelineKind, string> = { account: "Account", mock: "Mocks", payment: "Payments", service: "Calls & sessions", email: "Emails", chat: "Chat" };

/** Everything we know about one student, as plain rows. `buildTimeline` turns it into one list, newest first. */
export interface TimelineInput {
  user: { createdAt: Date; emailVerified: Date | null; welcomedAt: Date | null; onboardedAt: Date | null };
  signup: { via?: string; exam?: string | null; campaign?: string; source?: string; fbclid?: boolean } | null;
  audits: { action: string; createdAt: Date }[];
  mocks: { title: string; startedAt?: string; submittedAt?: string; state: "not-started" | "in-progress" | "finished"; score?: number; maxScore?: number; pct?: number }[];
  orders: { product: string; amountPaise: number; status: string; createdAt: Date; paidAt: Date | null }[];
  guidance: { kind: string; status: string; createdAt: Date; scheduledAt: Date | null; confirmedAt: Date | null }[];
  sessions: { title: string; status: string; createdAt: Date; startsAt: Date | null; cancelledAt: Date | null }[];
  credits: { kind: string; type: string; delta: number; reason: string | null; createdAt: Date }[];
  emails: { subject: string; status: string; createdAt: Date }[];
  messages: { body: string; createdAt: Date; fromStudent: boolean }[];
}

const AUDIT_LABEL: Record<string, string> = { "auth.password_login": "Logged in with their password", "auth.first_password_set": "Chose a password", "auth.password_set": "Changed their password" };
const clip = (s: string, n = 140) => (s.length > n ? `${s.slice(0, n)}…` : s);
const inr = (p: number) => formatPaise(p);
const istTime = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

export function buildTimeline(i: TimelineInput): TimelineEvent[] {
  const ev: TimelineEvent[] = [];
  const add = (at: Date | string | null | undefined, e: Omit<TimelineEvent, "at">) => { if (at) ev.push({ at: new Date(at), ...e }); };

  const s = i.signup;
  const from = s?.campaign || s?.source || (s?.fbclid ? "a Meta ad" : "");
  add(i.user.createdAt, { kind: "account", tone: "indigo", title: "Signed up", detail: [s?.via === "start" ? "On the /start page" : null, s?.exam ? `Exam: ${s.exam}` : null, from ? `From ${from}` : null].filter(Boolean).join(" · ") || undefined });
  add(i.user.emailVerified, { kind: "account", tone: "green", title: "Opened the login link and signed in" });
  add(i.user.welcomedAt, { kind: "account", tone: "stone", title: "First opened the dashboard" });
  add(i.user.onboardedAt, { kind: "account", tone: "stone", title: "Finished onboarding" });
  for (const a of i.audits) if (AUDIT_LABEL[a.action]) add(a.createdAt, { kind: "account", tone: "stone", title: AUDIT_LABEL[a.action] });

  for (const m of i.mocks) {
    if (m.state === "not-started") continue;
    add(m.startedAt, { kind: "mock", tone: "indigo", title: `Started ${m.title}` });
    if (m.state === "finished") add(m.submittedAt, { kind: "mock", tone: "green", title: `Finished ${m.title}`, detail: m.score !== undefined ? `${m.score} / ${m.maxScore}${m.pct !== undefined ? ` (${m.pct}%)` : ""}` : undefined });
  }

  for (const o of i.orders) {
    if (o.status === "CREATED") add(o.createdAt, { kind: "payment", tone: "amber", title: `Opened checkout for ${o.product}`, detail: `${inr(o.amountPaise)}, not paid` });
    else if (o.status === "FAILED") add(o.createdAt, { kind: "payment", tone: "oxblood", title: `Payment failed: ${o.product}`, detail: inr(o.amountPaise) });
    else if (o.status === "REFUNDED") add(o.paidAt ?? o.createdAt, { kind: "payment", tone: "oxblood", title: `Refunded: ${o.product}`, detail: inr(o.amountPaise) });
    else add(o.paidAt ?? o.createdAt, { kind: "payment", tone: "green", title: `Bought ${o.product}`, detail: `${inr(o.amountPaise)}${o.status === "PARTIALLY_REFUNDED" ? " (partly refunded)" : ""}` });
  }

  for (const g of i.guidance) {
    const name = g.kind === "STRATEGY_DIRECT" ? "strategy call" : "guidance call";
    add(g.createdAt, { kind: "service", tone: "indigo", title: `Booked a ${name}`, detail: g.status.toLowerCase().replace(/_/g, " ") });
    add(g.scheduledAt, { kind: "service", tone: "indigo", title: `Your ${name} was set`, detail: `For ${istTime(g.scheduledAt as Date)} IST` });
    add(g.confirmedAt, { kind: "service", tone: "green", title: `Confirmed the ${name}` });
  }
  for (const x of i.sessions) {
    add(x.createdAt, { kind: "service", tone: "indigo", title: `Booked ${x.title}`, detail: `${x.startsAt ? `For ${istTime(x.startsAt)} IST · ` : ""}${(SESSION_STATUS as Record<string, { label: string }>)[x.status]?.label ?? x.status}` });
    add(x.cancelledAt, { kind: "service", tone: "oxblood", title: `${x.title} was cancelled` });
  }

  for (const c of i.credits) {
    if (!["GRANT", "ADJUST"].includes(c.type)) continue;
    const label = (CREDIT_LABEL as Record<string, string>)[c.kind] ?? c.kind;
    add(c.createdAt, { kind: "payment", tone: c.delta >= 0 ? "green" : "oxblood", title: `${c.delta >= 0 ? "Got" : "Lost"} ${Math.abs(c.delta)} ${label} credit${Math.abs(c.delta) === 1 ? "" : "s"}`, detail: c.reason ?? undefined });
  }

  for (const e of i.emails) add(e.createdAt, { kind: "email", tone: e.status === "SENT" ? "stone" : "oxblood", title: `Email: ${e.subject}`, detail: e.status === "SENT" ? undefined : `Not delivered (${e.status.toLowerCase()})` });
  for (const m of i.messages) add(m.createdAt, { kind: "chat", tone: m.fromStudent ? "indigo" : "stone", title: m.fromStudent ? "They wrote to you" : "You wrote to them", detail: clip(m.body) });

  return ev.sort((a, b) => b.at.getTime() - a.at.getTime());
}

/** Loads everything for one student and builds the timeline. */
export async function loadStudentTimeline(userId: string, email: string): Promise<TimelineEvent[]> {
  const [user, signups, audits, mockData, orders, guidance, sessions, credits, emails, messages] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { createdAt: true, emailVerified: true, studentProfile: { select: { welcomedAt: true, onboardedAt: true } } } }),
    db.auditLog.findFirst({ where: { action: "auth.signup", entityId: userId }, select: { after: true } }),
    db.auditLog.findMany({ where: { actorId: userId, action: { in: Object.keys(AUDIT_LABEL) } }, orderBy: { createdAt: "desc" }, take: 40, select: { action: true, createdAt: true } }),
    loadStudentMocks(db, userId),
    db.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 40, select: { amountPaise: true, status: true, createdAt: true, product: { select: { name: true } }, payments: { select: { capturedAt: true, createdAt: true }, orderBy: { createdAt: "asc" }, take: 1 } } }),
    db.guidanceBooking.findMany({ where: { userId }, select: { kind: true, status: true, createdAt: true, scheduledAt: true, confirmedAt: true } }),
    db.session.findMany({ where: { studentId: userId }, orderBy: { createdAt: "desc" }, take: 40, select: { type: true, focus: true, status: true, createdAt: true, startsAt: true, cancelledAt: true } }),
    db.creditLedger.findMany({ where: { userId, type: { in: ["GRANT", "ADJUST"] } }, orderBy: { createdAt: "desc" }, take: 40, select: { kind: true, type: true, delta: true, reason: true, createdAt: true } }),
    db.emailLog.findMany({ where: { recipient: { equals: email, mode: "insensitive" } }, orderBy: { createdAt: "desc" }, take: 60, select: { subject: true, status: true, createdAt: true } }),
    db.message.findMany({ where: { OR: [{ fromUserId: userId }, { toUserId: userId }] }, orderBy: { createdAt: "desc" }, take: 60, select: { body: true, createdAt: true, fromUserId: true } }),
  ]);
  if (!user) return [];
  return buildTimeline({
    user: { createdAt: user.createdAt, emailVerified: user.emailVerified, welcomedAt: user.studentProfile?.welcomedAt ?? null, onboardedAt: user.studentProfile?.onboardedAt ?? null },
    signup: (signups?.after ?? null) as TimelineInput["signup"],
    audits,
    mocks: mockData.rows,
    orders: orders.map((o) => ({ product: o.product.name, amountPaise: o.amountPaise, status: o.status, createdAt: o.createdAt, paidAt: o.payments[0]?.capturedAt ?? o.payments[0]?.createdAt ?? null })),
    guidance: guidance.map((g) => ({ ...g, status: String(g.status) })),
    sessions: sessions.map((x) => ({ title: sessionTitle(x.type, x.focus), status: String(x.status), createdAt: x.createdAt, startsAt: x.startsAt, cancelledAt: x.cancelledAt })),
    credits: credits.map((c) => ({ ...c, kind: String(c.kind), type: String(c.type) })),
    emails: emails.map((e) => ({ ...e, status: String(e.status) })),
    messages: messages.map((m) => ({ body: m.body, createdAt: m.createdAt, fromStudent: m.fromUserId === userId })),
  });
}

import Link from "next/link";
import { PortalPage } from "@/components/portal/portal-page";
import { Empty, Kpi, KpiGrid, Panel, StatusPill } from "@/components/portal/ui";
import { db } from "@/lib/db";
import { fmtWhen, relative } from "@/lib/format";
import { planFollowUp, runAfter, type FollowUpTemplate } from "@/server/follow-up-plan";
import { followUpsEnabled } from "@/server/follow-up-switch";
import { setFollowUpsAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Follow-ups" };

/** Every email this page tracks, in plain words. */
const LABEL: Record<string, string> = {
  quickstart_link: "Login link", magic_link: "Login link", free_mock_start: "Start reminder", free_mock_start_2: "Last start reminder", free_mock_unfinished: "Unfinished-mock reminder",
  free_mock_pack: "Pack offer", free_mock_pack_2: "Pack follow-up", crosssell_xat: "XAT add-on offer", abandoned_checkout: "Cart reminder",
};
const TRACKED = Object.keys(LABEL);
const STATE: Record<string, { label: string; tone: "green" | "amber" | "indigo" | "stone" }> = {
  bought: { label: "Bought", tone: "green" }, finished: { label: "Finished a mock", tone: "indigo" }, in_progress: { label: "Mock unfinished", tone: "amber" }, not_started: { label: "Not started", tone: "stone" },
};

export default async function FollowUpsPage() {
  const now = new Date();
  const on = await followUpsEnabled();
  const students = await db.user.findMany({
    where: { role: "STUDENT", isDemo: false, status: "ACTIVE", createdAt: { gt: new Date(now.getTime() - 30 * 86_400_000) } },
    orderBy: { createdAt: "desc" }, take: 150,
    select: { id: true, email: true, name: true, createdAt: true, emailVerified: true, passwordHash: true, studentProfile: { select: { welcomedAt: true } } },
  });
  const ids = students.map((s) => s.id);
  const emails = students.map((s) => s.email);
  const [attempts, logs, orders, signups, failed] = await Promise.all([
    db.mockAttempt.findMany({ where: { userId: { in: ids }, mock: { isTest: true } }, select: { userId: true, status: true, endsAt: true, submittedAt: true } }),
    db.emailLog.findMany({ where: { recipient: { in: emails }, template: { in: TRACKED } }, orderBy: { createdAt: "asc" }, select: { recipient: true, template: true, status: true, createdAt: true, error: true } }),
    db.order.findMany({ where: { status: { in: ["PAID", "PARTIALLY_REFUNDED"] }, OR: [{ userId: { in: ids } }, { guestEmail: { in: emails } }] }, select: { userId: true, guestEmail: true } }),
    db.auditLog.findMany({ where: { action: "auth.signup", entityId: { in: ids } }, select: { entityId: true, after: true } }),
    db.emailLog.findMany({ where: { status: "FAILED", template: { in: TRACKED }, createdAt: { gt: new Date(now.getTime() - 7 * 86_400_000) } }, orderBy: { createdAt: "desc" }, take: 20, select: { recipient: true, template: true, createdAt: true, error: true } }),
  ]);

  const buyerIds = new Set(orders.map((o) => o.userId).filter(Boolean) as string[]);
  const buyerEmails = new Set(orders.map((o) => o.guestEmail.toLowerCase()));
  const src = new Map(signups.map((a) => [a.entityId, (a.after ?? {}) as { campaign?: string; source?: string; exam?: string | null }]));

  const leads = students.map((s) => {
    const mine = logs.filter((l) => l.recipient.toLowerCase() === s.email.toLowerCase());
    const sent: Partial<Record<FollowUpTemplate, Date>> = {};
    for (const l of mine) if (l.status === "SENT" && l.template in LABEL) sent[l.template as FollowUpTemplate] = l.createdAt;
    const bought = buyerIds.has(s.id) || buyerEmails.has(s.email.toLowerCase());
    const plan = planFollowUp({ createdAt: s.createdAt, bought, attempts: attempts.filter((a) => a.userId === s.id), sent }, now);
    const loggedIn = Boolean(s.emailVerified || s.studentProfile?.welcomedAt);
    return { s, mine, plan, loggedIn, passwordSet: Boolean(s.passwordHash), bought, finishedMock: attempts.some((a) => a.userId === s.id && a.status === "SUBMITTED"), from: src.get(s.id) };
  });

  const nextRun = runAfter(now, now);
  const going = leads.filter((l) => l.plan.next && runAfter(l.plan.next.due, now).getTime() <= nextRun.getTime()).sort((a, b) => (a.plan.next!.due.getTime()) - (b.plan.next!.due.getTime()));
  const stuck = leads.filter((l) => !l.loggedIn && !l.bought && now.getTime() - l.s.createdAt.getTime() > 86_400_000);
  const count = (f: (l: (typeof leads)[number]) => boolean) => leads.filter(f).length;

  return (
    <PortalPage width="max-w-[1000px]">
      <section className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 shadow-card ${on ? "border-line bg-card" : "border-oxblood-line bg-oxblood-tint"}`} aria-label="Automatic follow-up emails switch">
        <div className="max-w-[62ch]">
          <p className="font-display text-[15px] font-bold text-ink">Automatic follow-up emails are {on ? "ON" : "OFF"}</p>
          <p className="mt-1 text-[12px] leading-[1.6] text-ink-muted">{on ? "The reminders, pack offers, XAT add-on offer and cart reminder go out by themselves once a day." : "Nothing in the list below is being sent. Switch it on and the next daily run carries on where it left off."} The login link and every system email (bookings, receipts, mentor mail) are never affected by this switch.</p>
        </div>
        <form action={setFollowUpsAction}>
          <input type="hidden" name="on" value={on ? "false" : "true"} />
          <button type="submit" className={`min-h-11 rounded-lg px-5 text-[13px] font-semibold ${on ? "border border-line-strong bg-white text-ink hover:bg-surface" : "bg-brand text-white shadow-glow hover:brightness-110"}`}>{on ? "Turn off" : "Turn on"}</button>
        </form>
      </section>
      <KpiGrid>
        <Kpi label="Signed up, 30 days" value={leads.length} />
        <Kpi label="Opened their login link" value={count((l) => l.loggedIn)} note={`${count((l) => l.passwordSet)} set a password`} accent="teal" />
        <Kpi label="Finished a free mock" value={count((l) => l.finishedMock)} accent="indigo" />
        <Kpi label="Bought" value={count((l) => l.bought)} accent="gold" />
      </KpiGrid>

      <Panel title={`${on ? "Going out" : "Would go out"} at the next run: ${fmtWhen(nextRun)} IST`} flush={false}>
        <p className="mb-2.5 text-[12px] leading-[1.55] text-ink-muted">{on ? "The follow-up emails go out once a day, around 10:00 IST." : "The switch is off, so none of these will be sent until you turn it back on."} {going.length === 1 ? "One person is" : `${going.length} people are`} due at the next run. Anyone who buys before then is skipped automatically.</p>
        {going.length === 0 ? <Empty>No follow-up is due at the next run.</Empty> : going.map((l) => (
          <div key={l.s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft py-2 text-[12.5px] last:border-b-0">
            <Link href={`/admin/students/${l.s.id}`} className="break-all font-semibold">{l.s.email}</Link>
            <span className="text-ink-body">{LABEL[l.plan.next!.template]}</span>
          </div>
        ))}
      </Panel>

      {(failed.length > 0 || stuck.length > 0) && (
        <Panel title="Needs a look" flush={false}>
          {failed.map((f, i) => (
            <p key={i} className="border-b border-line-soft py-2 text-[12.5px] text-oxblood last:border-b-0"><b>Failed to send</b> · {LABEL[f.template] ?? f.template} to {f.recipient} · {fmtWhen(f.createdAt)}{f.error ? ` · ${f.error.slice(0, 90)}` : ""}</p>
          ))}
          {stuck.length > 0 && <p className="pt-2 text-[12.5px] leading-[1.6] text-ink-body"><b>{stuck.length}</b> {stuck.length === 1 ? "person has" : "people have"} not opened their login link after a day. Their email may be mistyped or in spam, or they have not looked yet. They are marked below.</p>}
        </Panel>
      )}

      <Panel title="Every sign-up, newest first" flush={false}>
        {leads.length === 0 ? <Empty>No sign-ups in the last 30 days.</Empty> : leads.map((l) => (
          <div key={l.s.id} className="border-b border-line-soft py-3 last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={`/admin/students/${l.s.id}`} className="break-all text-[13px] font-semibold">{l.s.email}</Link>
              <span className="flex flex-wrap items-center gap-1.5">
                {!l.loggedIn && !l.bought && <StatusPill tone="amber">Link not opened</StatusPill>}
                {l.loggedIn && !l.passwordSet && <StatusPill tone="stone">No password yet</StatusPill>}
                <StatusPill tone={STATE[l.plan.state].tone}>{STATE[l.plan.state].label}</StatusPill>
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] text-ink-faint">Signed up {fmtWhen(l.s.createdAt)} ({relative(l.s.createdAt, now)}){l.from?.campaign || l.from?.source ? ` · from ${l.from.campaign || l.from.source}` : ""}{l.from?.exam ? ` · ${l.from.exam}` : ""}</p>
            <p className="mt-1.5 text-[12px] leading-[1.7] text-ink-body">
              <b>Sent:</b> {l.mine.length === 0 ? "nothing yet" : l.mine.map((m) => `${LABEL[m.template]}${m.status === "SENT" ? "" : ` (${m.status.toLowerCase()})`} ${fmtWhen(m.createdAt)}`).join(" · ")}
            </p>
            <p className="text-[12px] leading-[1.7] text-ink-body"><b>Next:</b> {l.plan.next ? `${LABEL[l.plan.next.template]}, ${fmtWhen(runAfter(l.plan.next.due, now))} IST${on ? "" : " (paused)"}` : l.plan.note}</p>
          </div>
        ))}
      </Panel>
    </PortalPage>
  );
}

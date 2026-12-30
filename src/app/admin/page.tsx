import Link from "next/link";
import clsx from "clsx";
import { cookies } from "next/headers";
import { ArrowDownRight, ArrowRight, ArrowUpRight, FileCheck2, GraduationCap, IndianRupee, Landmark, Mail, Package, PenSquare, Percent, PiggyBank, Rocket, Settings, ShoppingBag, Sparkles, Users, Video } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { Avatar, Empty, Meter, Panel, StatusPill } from "@/components/portal/ui";
import { CallOutcome } from "@/components/portal/call-outcome";
import { AssignPicker } from "@/components/admin/assign-controls";
import { ContactMessages } from "@/components/admin/contact-messages";
import { GuidanceRequests } from "@/components/admin/guidance-requests";
import { RequestControls } from "@/components/admin/request-controls";
import { RunningMocks } from "@/components/admin/running-mocks";
import { DashboardBoard, type Widget } from "@/components/admin/dashboard/board";
import { Notes } from "@/components/admin/dashboard/notes";
import { TodoCard, type TodoSection } from "@/components/admin/dashboard/todo";
import { CompactInrCount } from "@/components/admin/shell/inr-count";
import { ActivityFeed, ago } from "@/components/admin/viz/activity-feed";
import { Donut } from "@/components/admin/viz/donut";
import { Funnel } from "@/components/admin/viz/funnel";
import { HeroSpark } from "@/components/admin/viz/hero-spark";
import { LaunchChecklist } from "@/components/admin/viz/launch-checklist";
import { RANGES } from "@/components/admin/viz/range-tabs";
import { StatTile } from "@/components/admin/viz/stat-tile";
import { TrendChart } from "@/components/admin/viz/trend-chart";
import { googleEnabled } from "@/auth";
import { DASH_COOKIE, parseLayout } from "@/lib/admin-look";
import { db as rawDb } from "@/lib/db";
import { nowMs } from "@/lib/datetime";
import { fmtTime, fmtWhen } from "@/lib/format";
import { GATEWAY_EFFECTIVE_PERCENT, gatewayFeeNotice } from "@/lib/gateway-fee";
import { SESSION_STATUS, sessionTitle } from "@/lib/labels";
import { compactInr, greeting } from "@/lib/metrics";
import { secondChoice } from "@/lib/request-times";
import { CALL_TYPES } from "@/lib/session-kind";
import { getSettings } from "@/lib/settings-db";
import { PERSONA_EMAIL } from "@/lib/student-mode";
import { todoFor } from "@/server/admin-counts";
import { loadActivity, loadEarlyBird, loadFunnel, loadGuidanceRequests, loadLaunchChecklist, loadMockBoard, loadMoney, loadRunningMocks, loadTrends } from "@/server/admin-metrics";
import { adminDb, demoEnabled } from "@/server/demo";
import { emailConfigured } from "@/server/email";
import { suggestMentor } from "@/server/admin";
import { mentorOptions } from "@/server/schedule-options";
import { istDateString, istDayRange } from "@/server/scheduling";
import { requireAdmin } from "@/server/session";

export const dynamic = "force-dynamic";
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";
const SHOWN = 5;
const ACTIONS = [
  { href: "/admin/mailbox?tab=mail&compose=1", label: "Write an email", icon: PenSquare },
  { href: "/admin/mocks", label: "Mocks", icon: FileCheck2 },
  { href: "/admin/products", label: "Products & prices", icon: Package },
  { href: "/admin/finance", label: "Finance", icon: Landmark },
  { href: "/admin/students", label: "Students", icon: GraduationCap },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const More = ({ n, href, label }: { n: number; href: string; label: string }) => (
  <Link href={href} className="inline-flex min-h-9 items-center gap-1.5 text-[12px] font-semibold no-underline hover:underline">{n > 0 ? `${n} more · ` : ""}{label}<ArrowRight className="size-3.5" aria-hidden /></Link>
);
const Line = ({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">
    <Avatar name={title} size={32} />
    <div className="min-w-[140px] flex-1"><p className="truncate text-[13px] font-semibold text-ink">{title}</p><p className="text-[11.5px] text-ink-faint">{sub}</p></div>
    {children}
  </div>
);

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const db = await adminDb();
  const admin = await requireAdmin();
  const now = new Date(nowMs());
  const { range: rangeParam } = await searchParams;
  const range = RANGES.find((r) => r.key === rangeParam) ?? RANGES[1];
  const DAYS = range.days;
  const { from: todayFrom, to: todayTo } = istDayRange(istDateString(now));
  const weekAhead = new Date(now.getTime() + 7 * 86_400_000);
  const open = { in: ["CONFIRMED" as const, "REQUESTED" as const] };
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const withStudent = { student: { select: { name: true, phone: true } } };

  const [t, funnel, board, activity, early, money, demoOn, guidance, todo, running, settings, jar] = await Promise.all([
    loadTrends(db, DAYS, now), loadFunnel(db), loadMockBoard(db), loadActivity(db, 12), loadEarlyBird(), loadMoney(db, now), demoEnabled(),
    loadGuidanceRequests(db, rawDb, PERSONA_EMAIL), todoFor(admin.isDemo), loadRunningMocks(db, now), getSettings(), cookies(),
  ]);
  const checklist = await loadLaunchChecklist(db, { googleOn: googleEnabled(), emailOn: emailConfigured(), demoOn });
  const fee = gatewayFeeNotice(now);

  const [requests, toClose, unassigned, mentors, todaySessions, nextSessions, piBooked, piTotal, gdSeatsFilled, gdSeatsTotal, sessionsWindow, payoutReady] = await Promise.all([
    db.session.findMany({ where: { status: "REQUESTED" }, orderBy: { startsAt: "asc" }, include: withStudent }),
    db.session.findMany({ where: { status: "CONFIRMED", type: { in: CALL_TYPES }, startsAt: { lte: now } }, orderBy: { startsAt: "asc" }, include: withStudent }),
    db.session.findMany({ where: { status: "CONFIRMED", mentorId: null, startsAt: { gt: now }, type: { not: "PANEL_PI" } }, orderBy: { startsAt: "asc" }, include: withStudent }),
    db.mentorProfile.findMany({ where: { status: "ACTIVE" }, include: { user: { select: { name: true } } } }),
    db.session.findMany({ where: { startsAt: { gte: todayFrom, lt: todayTo } }, orderBy: { startsAt: "asc" }, include: { ...withStudent, mentor: { include: { user: { select: { name: true } } } } } }),
    db.session.findMany({ where: { startsAt: { gte: todayTo }, status: open }, orderBy: { startsAt: "asc" }, take: 4, include: { ...withStudent, mentor: { include: { user: { select: { name: true } } } } } }),
    db.slot.count({ where: { status: "BOOKED", startsAt: { gte: now, lt: weekAhead } } }),
    db.slot.count({ where: { startsAt: { gte: now, lt: weekAhead } } }),
    db.gdParticipant.count({ where: { status: "JOINED", batch: { startsAt: { gte: now, lt: weekAhead } } } }),
    db.gdBatch.aggregate({ where: { startsAt: { gte: now, lt: weekAhead } }, _sum: { capacity: true } }),
    db.session.count({ where: { startsAt: { gte: weekAgo, lte: new Date(weekAgo.getTime() + 14 * 86_400_000) }, status: { in: ["CONFIRMED", "REQUESTED", "COMPLETED"] } } }),
    db.payoutAccrual.count({ where: { status: "APPROVED" } }),
  ]);
  const suggestions = await Promise.all(unassigned.slice(0, SHOWN).map((s) => suggestMentor(s.id)));
  const who = (s: (typeof requests)[number]) => `${nm(s.student?.name)} · ${sessionTitle(s.type, s.focus)}`;

  // ───── Do these now: the things that can be settled here first, then everything else as links. ─────
  const sections: TodoSection[] = [
    { key: "requests", label: "Booking requests", count: requests.length, node: (
      <div className="flex flex-col gap-3">
        {requests.slice(0, SHOWN).map((s) => {
          const times = [s.startsAt, secondChoice(s.notes)].map((d, i) => (d ? { choice: i + 1, label: fmtWhen(d), past: d.getTime() <= now.getTime() } : null)).filter((x) => x !== null);
          return <div key={s.id} className="flex flex-col gap-2 rounded-xl border border-gold-line bg-surface p-3"><Line title={who(s)} sub={s.student?.phone ?? "No phone given"} /><RequestControls sessionId={s.id} times={times} mentors={mentorOptions(mentors, settings, s.type, s.focus)} /></div>;
        })}
        {requests.length > SHOWN && <More n={requests.length - SHOWN} href="/admin/scheduler" label="Open schedule" />}
      </div>
    ) },
    { key: "calls", label: "Did the call happen?", count: toClose.length, node: (
      <div className="flex flex-col gap-3">
        {toClose.slice(0, SHOWN).map((s) => <Line key={s.id} title={who(s)} sub={s.startsAt ? fmtWhen(s.startsAt) : ""}><CallOutcome as="admin" sessionId={s.id} started small /></Line>)}
        {toClose.length > SHOWN && <More n={toClose.length - SHOWN} href="/admin/sessions?filter=close" label="See all" />}
      </div>
    ) },
    { key: "assign", label: "Needs a mentor", count: unassigned.length, node: (
      <div className="flex flex-col gap-3">
        {unassigned.slice(0, SHOWN).map((s, i) => <Line key={s.id} title={who(s)} sub={s.startsAt ? fmtWhen(s.startsAt) : ""}><AssignPicker sessionId={s.id} options={mentorOptions(mentors, settings, s.type, s.focus)} suggestedId={suggestions[i]?.mentorId} /></Line>)}
        {unassigned.length > SHOWN && <More n={unassigned.length - SHOWN} href="/admin/scheduler" label="Open schedule" />}
      </div>
    ) },
    ...todo.groups.filter((g) => !["requests", "calls", "unassigned"].includes(g.key)).map((g) => ({ key: g.key, label: g.label, count: g.total, node: (
      <div className="flex flex-col gap-1">
        {g.items.slice(0, SHOWN).map((i) => (
          <Link key={i.id} href={i.href} className="flex min-h-10 items-center gap-3 rounded-lg px-2 text-inherit no-underline hover:bg-surface hover:no-underline">
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink-body">{i.title}</span>
            <span className="flex-none text-[11.5px] text-ink-faint">{i.meta}</span>
            <ArrowRight className="size-3.5 flex-none text-ink-faint" aria-hidden />
          </Link>
        ))}
        <More n={g.total - Math.min(SHOWN, g.items.length)} href={g.href} label={g.cta} />
      </div>
    ) })),
    { key: "payout", label: "Payout run ready", count: payoutReady ? 1 : 0, node: <More n={0} href="/admin/payouts" label={`${payoutReady} accrual${payoutReady === 1 ? "" : "s"} approved. Create the run`} /> },
  ];

  const agenda = [...todaySessions, ...nextSessions];
  const link = (s: (typeof agenda)[number]) => s.meetingUrl ?? s.mentor?.meetingUrl ?? null;
  const month = t.revenue.value;
  const aov = t.orders.value ? Math.round(t.revenue.value / t.orders.value) : 0;
  const conv = funnel.signedUp ? Math.round((funnel.buyers / funnel.signedUp) * 100) : 0;
  const trendMetrics = [
    { key: "revenue", label: "Revenue", tone: "oxblood" as const, kind: "inr" as const, current: t.revenue.series, previous: t.revenue.prevSeries },
    { key: "orders", label: "Orders", tone: "gold" as const, kind: "int" as const, current: t.orders.series, previous: t.orders.prevSeries },
    { key: "signups", label: "New students", tone: "teal" as const, kind: "int" as const, current: t.signups.series, previous: t.signups.prevSeries },
    { key: "attempts", label: "Mock attempts", tone: "indigo" as const, kind: "int" as const, current: t.attempts.series, previous: t.attempts.prevSeries },
  ];
  const dateLabel = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(now);
  const firstName = (admin.name ?? "").split(" ")[0] || "there";
  const messages = todo.contacts.length || guidance.length;

  const widgets: Widget[] = [
    { id: "hero", title: "Greeting and revenue", node: (
      <section className="relative overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-white/5 sm:p-7" aria-label="Overview">
        <span aria-hidden className="anim-aurora-a pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-oxblood/45 blur-3xl" />
        <span aria-hidden className="anim-aurora-b pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-gold/20 blur-3xl" />
        <span aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="type-eyebrow text-gold">{dateLabel}</p>
            <h1 className="mt-2 font-display text-[28px] font-bold leading-[1.15] sm:text-[32px]">{greeting(now)}, {firstName}</h1>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.07em] text-dark-soft">Revenue, last {DAYS} days</p>
            <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-2">
              <p className="font-display text-[40px] font-bold leading-none"><CompactInrCount value={month} /></p>
              {t.revenue.pct !== null && (
                <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-bold ${t.revenue.pct >= 0 ? "bg-teal/25 text-[#8fe0d4]" : "bg-oxblood/40 text-[#f2b3bb]"}`}>
                  {t.revenue.pct >= 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}{Math.abs(t.revenue.pct)}% vs the {DAYS} days before
                </span>
              )}
            </div>
            <p className="mt-2 text-[12.5px] text-dark-soft">{t.orders.value} order{t.orders.value === 1 ? "" : "s"} · {t.signups.value} new student{t.signups.value === 1 ? "" : "s"} · {t.attempts.value} mock{t.attempts.value === 1 ? "" : "s"} taken</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {ACTIONS.map((a) => (
                <Link key={a.href} href={a.href} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/[0.14] hover:no-underline">
                  <a.icon className="size-4 text-gold" aria-hidden />{a.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="min-w-0"><HeroSpark data={t.revenue.series} labels={t.labels} /></div>
        </div>
      </section>
    ) },
    { id: "todo", title: "Do these now", node: <TodoCard sections={sections} /> },
    { id: "today", title: "Today and next", node: (
      <Panel title="Today and next" action={<Link href="/admin/scheduler" className="text-xs font-semibold">Schedule</Link>}>
        {agenda.length === 0 ? <Empty art="calendar">Nothing booked yet.</Empty> : agenda.map((s) => {
          const st = !s.mentorId && s.type !== "GD_BATCH" ? { label: "Needs mentor", tone: "oxblood" as const } : SESSION_STATUS[s.status];
          const url = link(s);
          const today = s.startsAt && s.startsAt < todayTo;
          return (
            <div key={s.id} className="flex items-center gap-3 border-b border-line-soft px-3.5 py-2.5 last:border-b-0">
              <span className={clsx("tnum w-16 flex-none rounded-lg px-1 py-1.5 text-center text-[11.5px] font-bold leading-tight", today ? "bg-oxblood-tint text-oxblood" : "bg-line-soft text-ink-muted")}>{today ? fmtTime(s.startsAt!) : s.startsAt ? fmtWhen(s.startsAt).split(",")[0] : "—"}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-ink">{nm(s.student?.name) === "—" ? "GD batch" : nm(s.student?.name)}</span><span className="block truncate text-[11.5px] text-ink-faint">{sessionTitle(s.type, s.focus)} · {s.mentor ? nm(s.mentor.user.name) : "no mentor"}{!today && s.startsAt ? ` · ${fmtTime(s.startsAt)}` : ""}</span></span>
              <StatusPill tone={st.tone}>{st.label}</StatusPill>
              {url && today && s.status === "CONFIRMED" && <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 flex-none items-center gap-1.5 rounded-lg bg-brand px-3 text-[12px] font-semibold text-white no-underline hover:text-white hover:no-underline hover:brightness-110"><Video className="size-3.5" aria-hidden />Join</a>}
            </div>
          );
        })}
      </Panel>
    ) },
    { id: "running", title: "Mocks running now", node: <RunningMocks running={running.running} lapsed={running.lapsed} now={now} /> },
    { id: "messages", title: "Messages and calls to arrange", node: messages ? (
      <div className="flex flex-col gap-4">
        <ContactMessages rows={todo.contacts.map((c) => ({ ...c, when: ago(c.createdAt, now) }))} />
        <GuidanceRequests rows={guidance.map((c) => ({ key: c.key, userId: c.userId, kind: c.kind, name: c.name, email: c.email, phone: c.phone, product: c.product, schedule: c.schedule, when: ago(c.paidAt, now) }))} />
      </div>
    ) : null },
    { id: "tiles", title: "Headline numbers", node: (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile tone="oxblood" label={`Revenue · ${DAYS} days`} value={compactInr(t.revenue.value)} pct={t.revenue.pct} sub={`Before: ${compactInr(t.revenue.prev)}`} icon={<IndianRupee />} series={t.revenue.series} />
        <StatTile tone="gold" label={`Orders · ${DAYS} days`} value={t.orders.value} pct={t.orders.pct} sub={aov ? `${compactInr(aov)} average order` : "No orders yet"} icon={<ShoppingBag />} series={t.orders.series} />
        <StatTile tone="teal" label={`New students · ${DAYS} days`} value={t.signups.value} pct={t.signups.pct} sub={`${t.googleSignups.value} through Google`} icon={<Users />} series={t.signups.series} />
        <StatTile tone="indigo" label={`Mock attempts · ${DAYS} days`} value={t.attempts.value} pct={t.attempts.pct} sub={`${t.submitted.value} finished${t.completion !== null ? ` · ${t.completion}% completion` : ""}`} icon={<FileCheck2 />} series={t.attempts.series} />
        <StatTile tone="green" label="Kept, all time" value={compactInr(money.kept)} sub={`After ${compactInr(money.owed)} to mentors${money.refunded ? `, ${compactInr(money.refunded)} refunds` : ""}${fee.freeNow ? ", no gateway fee" : ""}`} icon={<PiggyBank />} />
        <StatTile tone="plum" label="Students who bought" value={`${conv}%`} sub={`${funnel.buyers} of ${funnel.signedUp} students`} icon={<Percent />} />
      </div>
    ) },
    { id: "trend", title: "How the business is moving", node: (
      <Panel title="How the business is moving" flush={false}><TrendChart labels={t.labels} metrics={trendMetrics} caption={`last ${DAYS} days, dashed line is the ${DAYS} days before`} /></Panel>
    ) },
    { id: "selling", title: "What is selling", node: (
      <Panel title="What is selling" flush={false} action={<Link href="/admin/analytics" className="text-xs font-semibold">Full analytics</Link>}>
        <Donut slices={t.salesMix.map((s) => ({ label: s.name, value: s.paise, text: compactInr(s.paise) }))} centerValue={compactInr(t.revenue.value)} centerLabel={`last ${DAYS} days`} emptyText="No sales yet" />
        <dl className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          {[{ k: "Orders", v: String(t.orders.value), cls: "bg-gold-tint text-gold-deep" }, { k: "Average order", v: aov ? compactInr(aov) : "—", cls: "bg-teal-tint text-teal" }, { k: "Early-bird", v: String(t.earlyBirdOrders), cls: "bg-plum-tint text-plum" }].map((x) => <div key={x.k} className={`rounded-xl px-2 py-2.5 ${x.cls}`}><dd className="tnum font-display text-[18px] font-bold leading-none">{x.v}</dd><dt className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] opacity-80">{x.k}</dt></div>)}
        </dl>
      </Panel>
    ) },
    { id: "funnel", title: "Where students drop off", node: (
      <Panel title="Where students drop off" flush={false}>
        <Funnel steps={[{ label: "Signed up", value: funnel.signedUp }, { label: "Added profile details", value: funnel.profiled }, { label: "Bought a plan", value: funnel.buyers }, { label: "Started a mock", value: funnel.started }, { label: "Finished a mock", value: funnel.finished }, { label: "Bought again", value: funnel.repeat }]} />
      </Panel>
    ) },
    { id: "activity", title: "Live activity", node: <Panel title="Live activity" flush={false}><div className="max-h-[420px] overflow-y-auto"><ActivityFeed items={activity} now={now} /></div></Panel> },
    { id: "notes", title: "My notes", node: <Notes /> },
    { id: "mocks", title: "Mocks", node: (
      <Panel title="Mocks" flush={false} action={<Link href="/admin/mocks" className="text-xs font-semibold">Manage</Link>}>
        {board.length === 0 ? <Empty art="chart">No published mocks yet.</Empty> : (
          <ul className="flex flex-col gap-3">
            {board.map((m) => (
              <li key={m.id}>
                <div className="flex items-baseline justify-between gap-2 text-[12.5px]"><span className="min-w-0 truncate text-ink-2">{m.title}{m.isTest && <span className="text-ink-faint"> · test</span>}</span><span className="tnum flex-none text-ink-faint">{m.started} started · {m.finished} done{m.avg !== null ? ` · avg ${m.avg.toFixed(1)}` : ""}</span></div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line-soft"><div className="h-full rounded-full bg-gradient-to-r from-indigo to-[#6a68c8]" style={{ width: `${m.started ? (m.finished / m.started) * 100 : 0}%` }} /></div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    ) },
    { id: "early", title: "Early-bird seats", node: (
      <Panel title="Early-bird seats" flush={false} action={<Link href="/admin/products" className="text-xs font-semibold">Prices</Link>}>
        {early.length === 0 ? <Empty art="chart">No early-bird offers running.</Empty> : (
          <ul className="flex flex-col gap-3.5">
            {early.map((e) => (
              <li key={e.name}>
                <div className="flex items-baseline justify-between gap-2 text-[12.5px]"><span className="min-w-0 truncate text-ink-2">{e.name}</span><span className="tnum flex-none font-semibold text-ink">{e.price} <span className="font-normal text-ink-faint line-through">{e.was}</span></span></div>
                <Meter pct={e.limit ? ((e.limit - e.left) / e.limit) * 100 : 0} tone="amber" note={`${e.limit - e.left} of ${e.limit} taken · ${e.left} left`} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    ) },
    { id: "email", title: "Email health", node: (
      <Panel title="Email health" flush={false} action={<Link href="/admin/mailbox?tab=auto" className="text-xs font-semibold"><Mail className="inline size-3.5" aria-hidden /> Mailbox</Link>}>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-teal-tint p-3"><p className="tnum font-display text-[24px] font-bold leading-none text-teal">{t.emailsSent.value}</p><p className="mt-1 text-[11.5px] text-ink-muted">sent, {DAYS} days</p></div>
          <div className={`rounded-xl p-3 ${t.emailsFailed.value ? "bg-oxblood-tint" : "bg-line-soft"}`}><p className={`tnum font-display text-[24px] font-bold leading-none ${t.emailsFailed.value ? "text-oxblood" : "text-ink-faint"}`}>{t.emailsFailed.value}</p><p className="mt-1 text-[11.5px] text-ink-muted">failed</p></div>
        </div>
        <p className="mt-3 text-[12px] leading-normal text-ink-faint">Receipts, reminders and sign-in links are sent from support@ through your own mailbox. A failed one shows its reason in the Mailbox log.</p>
      </Panel>
    ) },
    { id: "capacity", title: "Capacity this week", node: (
      <Panel title="Capacity this week" flush={false}>
        <div className="flex flex-col gap-3.5">
          <p className="text-[12px] text-ink-faint"><b className="tnum text-ink">{sessionsWindow}</b> session{sessionsWindow === 1 ? "" : "s"} in the 2-week window</p>
          <Meter label="Mock PI slots" note={`${piBooked} / ${piTotal || 0} booked`} pct={piTotal ? (piBooked / piTotal) * 100 : 0} tone="oxblood" />
          <Meter label="GD batch seats" note={`${gdSeatsFilled} / ${gdSeatsTotal._sum.capacity || 0} filled`} pct={gdSeatsTotal._sum.capacity ? (gdSeatsFilled / gdSeatsTotal._sum.capacity) * 100 : 0} tone="indigo" />
        </div>
      </Panel>
    ) },
    { id: "checklist", title: "Launch checklist", node: <Panel title="Launch checklist" flush={false} action={<Rocket className="size-4 text-ink-faint" aria-hidden />}><LaunchChecklist items={checklist} /></Panel> },
  ];

  return (
    <PortalPage width="max-w-[1240px]">
      <DashboardBoard widgets={widgets} initial={parseLayout(jar.get(DASH_COOKIE)?.value)}>
        <nav aria-label="Time range" className="inline-flex rounded-full border border-line bg-card p-1 shadow-xs">
          {RANGES.map((r) => <Link key={r.key} href={`/admin?range=${r.key}`} scroll={false} aria-current={range.key === r.key ? "page" : undefined} className={clsx("rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none no-underline hover:no-underline", range.key === r.key ? "bg-ink text-white" : "text-ink-muted hover:text-ink")}>{r.label}</Link>)}
        </nav>
      </DashboardBoard>
      {fee.freeNow && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-teal-line bg-gradient-to-r from-teal-tint via-white to-gold-tint px-4 py-3 shadow-xs" role="status">
          <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-teal text-white"><Sparkles className="size-[18px]" aria-hidden /></span>
          <p className="min-w-0 flex-1 text-[12.5px] leading-[1.55] text-ink-2"><b className="text-teal">Razorpay fee holiday.</b> No {GATEWAY_EFFECTIVE_PERCENT.toFixed(2)}% processing fee until <b>{fee.lastFreeDayLabel}</b>. Gateway cost is counted as ₹0 until then and as {GATEWAY_EFFECTIVE_PERCENT.toFixed(2)}% from {fee.startsLabel}.</p>
          <span className="rounded-full bg-teal px-3 py-1.5 text-[12px] font-bold text-white">{fee.daysLeft === 0 ? "Last free day" : `${fee.daysLeft} days left`}</span>
        </div>
      )}
    </PortalPage>
  );
}

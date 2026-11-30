import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Eye, FileCheck2, GraduationCap, IndianRupee, Percent, Target, TrendingUp, Wallet } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { Empty, Panel, Section, StatusPill } from "@/components/portal/ui";
import { BookForStudent } from "@/components/admin/admin-schedule";
import { LegalRecord } from "@/components/admin/legal-record";
import { ProfileDocumentsView } from "@/components/admin/profile-documents-view";
import { RefundButton } from "@/components/admin/refund-form";
import { CreditManager, ResetAttemptButton, type CreditTile } from "@/components/admin/student/controls";
import { FeedbackCards, PctTrend, StudentHero, TABS, TabNav, type TabKey } from "@/components/admin/student/parts";
import { ChatPanel } from "@/components/admin/chat-panel";
import { JourneyStrip, StudentTimeline } from "@/components/admin/student/timeline";
import { ActivityFeed } from "@/components/admin/viz/activity-feed";
import { HBars } from "@/components/admin/viz/hbars";
import { StatTile } from "@/components/admin/viz/stat-tile";
import { db } from "@/lib/db";
import { fmtDate, fmtWhen } from "@/lib/format";
import { CALL_OUTCOME, CREDIT_LABEL, SESSION_STATUS, sessionTitle } from "@/lib/labels";
import { compactInr } from "@/lib/metrics";
import { formatPaise } from "@/lib/money";
import { studentCompleteness } from "@/lib/profile";
import { getCreditSummary, getEnrollmentBreakdown } from "@/server/credits";
import { requireAdmin } from "@/server/session";
import { getThread } from "@/server/messages";
import { loadStudentFeedback, loadStudentMocks } from "@/server/student-detail";
import { KIND_LABEL, loadStudentTimeline, type TimelineKind } from "@/server/student-timeline";
import type { ActivityItem } from "@/server/admin-metrics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Student" };
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const CREDIT_KINDS = [
  { kind: "SNAP_MOCK", label: "SNAP mock credits", tone: "oxblood" as const },
  { kind: "CAT_MOCK", label: "CAT mock credits", tone: "indigo" as const },
  { kind: "XAT_MOCK", label: "XAT mock credits", tone: "plum" as const },
  { kind: "SNAP_TEST_MOCK", label: "SNAP test mock", tone: "gold" as const },
  { kind: "PI", label: "Mock PI", tone: "indigo" as const }, { kind: "GD", label: "GD / GE batch", tone: "teal" as const }, { kind: "WAT", label: "WAT", tone: "plum" as const },
  { kind: "SOP_BASIC", label: "SOP basic", tone: "gold" as const }, { kind: "SOP_DETAILED", label: "SOP detailed", tone: "gold" as const }, { kind: "SOP_REVISION", label: "SOP revision", tone: "gold" as const },
  { kind: "TRIAL_GUIDANCE", label: "Guidance call (30 min)", tone: "teal" as const }, { kind: "STRATEGY_DIRECT", label: "Strategy call (45 min)", tone: "teal" as const },
  { kind: "STRATEGY", label: "Strategy call (older kind)", tone: "teal" as const }, { kind: "GUIDANCE", label: "Guidance call (older kind)", tone: "teal" as const },
];

export default async function StudentDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; kind?: string }> }) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const tab: TabKey = TABS.find((t) => t.key === sp.tab)?.key ?? "overview";
  const student = await db.user.findUnique({ where: { id, role: "STUDENT" }, include: { studentProfile: true, calls: true, profileDocuments: { orderBy: { createdAt: "desc" } } } });
  if (!student) notFound();
  const p = student.studentProfile;
  const now = new Date();

  const [creditSummary, enrollments, orders] = await Promise.all([
    getCreditSummary(db, id),
    getEnrollmentBreakdown(db, id),
    db.order.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, include: { product: { select: { name: true } } } }),
  ]);
  const plans = enrollments.filter((e) => e.status === "ACTIVE").map((e) => e.productName);
  const paid = orders.filter((o) => ["PAID", "PARTIALLY_REFUNDED"].includes(o.status)).reduce((n, o) => n + o.amountPaise, 0);
  const completeness = studentCompleteness(p, student.profileDocuments.length, Boolean(student.avatarKey)).pct;
  const mockCredits = (creditSummary.SNAP_MOCK?.available ?? 0) + (creditSummary.CAT_MOCK?.available ?? 0) + (creditSummary.XAT_MOCK?.available ?? 0);

  const mocks = tab === "overview" || tab === "mocks" ? await loadStudentMocks(db, id) : null;

  return (
    <PortalPage width="max-w-[1100px]">
      <StudentHero student={{ id, name: nm(student.name), email: student.email, phone: student.phone, status: student.status as "ACTIVE" | "SUSPENDED", isDemo: student.isDemo }} plans={plans} completeness={completeness} joined={fmtDate(student.createdAt)} />
      <TabNav id={id} current={tab} />

      {tab === "overview" && mocks && <Overview />}
      {tab === "timeline" && <TimelineTab />}
      {tab === "chat" && <ChatTab />}
      {tab === "mocks" && mocks && <MocksTab />}
      {tab === "credits" && <CreditsTab />}
      {tab === "feedback" && <FeedbackTab />}
      {tab === "profile" && <ProfileTab />}
      {tab === "payments" && <PaymentsTab />}
    </PortalPage>
  );

  // ─────────── Timeline ───────────
  async function TimelineTab() {
    const kind = (Object.keys(KIND_LABEL) as TimelineKind[]).find((k) => k === sp.kind);
    const events = await loadStudentTimeline(id, student!.email);
    return <Panel title="Everything this student did, and everything we sent them" flush={false}><StudentTimeline id={id} events={events} kind={kind} now={now} /></Panel>;
  }

  // ─────────── Chat ───────────
  async function ChatTab() {
    const thread = await getThread(id);
    return (
      <section className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card" aria-label="Chat">
        <ChatPanel key={id} toUserId={id} firstName={nm(student!.name).split(/\s+/)[0] || "there"} messages={thread.map((m) => ({ id: m.id, body: m.body, createdAt: m.createdAt.toISOString(), fromThem: m.mine }))} />
      </section>
    );
  }

  // ─────────── Overview ───────────
  async function Overview() {
    const m = mocks!;
    const [sessions, feedback, ledger] = await Promise.all([
      db.session.findMany({ where: { studentId: id }, orderBy: { startsAt: "desc" }, take: 5, include: { mentor: { include: { user: { select: { name: true } } } } } }),
      loadStudentFeedback(db, id, (t, f) => sessionTitle(t as never, f as never)),
      db.creditLedger.findMany({ where: { userId: id, type: { in: ["GRANT", "ADJUST"] } }, orderBy: { createdAt: "desc" }, take: 6 }),
    ]);
    const sm = m.summary;
    const events: ActivityItem[] = [
      ...m.rows.filter((r) => r.state === "finished").map((r) => ({ kind: "mock" as const, at: r.submittedAt ?? r.startedAt ?? "", title: `Finished ${r.title}`, sub: `${r.score} / ${r.maxScore} (${r.pct}%) · ${r.correct} right, ${r.wrong} wrong`, href: `/admin/students/${id}/mocks/${r.attemptId}` })),
      ...m.rows.filter((r) => r.state === "in-progress").map((r) => ({ kind: "mock" as const, at: r.startedAt ?? "", title: `Started ${r.title}`, sub: "In progress", href: `/admin/students/${id}?tab=mocks` })),
      ...orders.filter((o) => o.status !== "CREATED").slice(0, 5).map((o) => ({ kind: "order" as const, at: o.createdAt.toISOString(), title: `${o.status === "REFUNDED" ? "Refunded" : "Bought"} ${o.product.name}`, sub: formatPaise(o.amountPaise), href: `/admin/students/${id}?tab=payments` })),
      ...feedback.slice(0, 3).map((f) => ({ kind: "contact" as const, at: f.at, title: `Feedback from ${f.mentor}`, sub: `${f.kind} · ${f.overall.toFixed(1)}/10`, href: `/admin/students/${id}?tab=feedback` })),
      ...ledger.filter((l) => l.type === "ADJUST").map((l) => ({ kind: "refund" as const, at: l.createdAt.toISOString(), title: `${l.delta > 0 ? "Gave" : "Took"} ${Math.abs(l.delta)} ${CREDIT_LABEL[l.kind]}`, sub: l.reason ?? "Admin change", href: `/admin/students/${id}?tab=credits` })),
    ].filter((e) => e.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
    const firstStart = m.rows.map((r) => r.startedAt).filter(Boolean).sort()[0];
    const firstFinish = m.rows.map((r) => r.submittedAt).filter(Boolean).sort()[0];
    const firstPaid = orders.filter((o) => ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"].includes(o.status)).map((o) => o.createdAt).sort((a, b) => a.getTime() - b.getTime())[0];
    return (
      <>
        <JourneyStrip steps={[
          { label: "Signed up", at: student!.createdAt }, { label: "Opened link", at: student!.emailVerified },
          { label: "Started a mock", at: firstStart ? new Date(firstStart) : null }, { label: "Finished a mock", at: firstFinish ? new Date(firstFinish) : null }, { label: "Bought", at: firstPaid ?? null },
        ]} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatTile tone="indigo" label="Mocks finished" value={`${sm.finished} / ${m.rows.length}`} sub={m.rows.some((r) => r.state === "in-progress") ? "One is running now" : "Of the published mocks"} icon={<FileCheck2 />} />
          <StatTile tone="oxblood" label="Average score" value={sm.avgScore !== null ? `${sm.avgScore} / ${sm.avgMax}` : "—"} sub={sm.avgPct !== null ? `${sm.avgPct}% · best ${sm.bestScore}/${sm.bestMax} · latest ${sm.latestScore}/${sm.latestMax}` : "After the first mock"} icon={<Target />} series={sm.trend.map((t) => t.pct)} />
          <StatTile tone="teal" label="Improvement" value={sm.improvement !== null ? `${sm.improvement > 0 ? "+" : ""}${sm.improvement} pts` : "—"} sub={sm.improvement !== null ? "Percentage points, first mock to latest" : "Needs two finished mocks"} icon={<TrendingUp />} />
          <StatTile tone="gold" label="Mock credits left" value={mockCredits} sub={`${creditSummary.SNAP_TEST_MOCK?.available ?? 0} test mock`} icon={<Wallet />} />
          <StatTile tone="green" label="Paid so far" value={compactInr(paid)} sub={`${orders.filter((o) => o.status === "PAID").length} order${orders.filter((o) => o.status === "PAID").length === 1 ? "" : "s"}`} icon={<IndianRupee />} />
          <StatTile tone="plum" label="Accuracy" value={sm.avgAccuracy !== null ? `${sm.avgAccuracy}%` : "—"} sub="Right answers out of those attempted" icon={<Percent />} />
        </div>
        <Section cols={460}>
          <Panel title="Progress across mocks" flush={false} action={<Link href={`/admin/students/${id}?tab=mocks`} className="text-xs font-semibold">All mocks</Link>}><PctTrend points={sm.trend.map((t) => ({ label: t.title, pct: t.pct, score: t.score, max: t.max }))} /></Panel>
          <Panel title="Recent activity" flush={false}><ActivityFeed items={events} now={now} /></Panel>
        </Section>
        <Section cols={460}>
          <Panel title="Where to help them" flush={false}>
            {sm.weakTopics.length ? <HBars items={sm.weakTopics.map((t) => ({ label: t.name, value: 100 - t.pct, text: `${t.pct}% right`, sub: `${t.correct}/${t.total}` }))} tone="oxblood" /> : <p className="text-[12.5px] text-ink-faint">Weak topics show here once they have finished a mock.</p>}
            {sm.strongTopics.length > 0 && <p className="mt-4 text-[12px] leading-[1.6] text-ink-muted"><b className="text-teal">Strong on:</b> {sm.strongTopics.map((t) => t.name).join(", ")}.</p>}
          </Panel>
          <Panel title="Latest mentor feedback" flush={false} action={<Link href={`/admin/students/${id}?tab=feedback`} className="text-xs font-semibold">All feedback</Link>}>
            {feedback.length === 0 ? <Empty art="sessions">No mentor feedback yet. It appears here when mentors submit it after a session or review.</Empty> : <ul className="flex flex-col gap-2.5">{feedback.slice(0, 3).map((f) => <li key={f.id} className="rounded-xl bg-surface p-3 text-[12.5px]"><p className="flex justify-between font-semibold text-ink"><span>{f.kind}</span><span className="tnum text-oxblood">{f.overall.toFixed(1)}/10</span></p><p className="mt-0.5 text-[11.5px] text-ink-faint">{f.mentor}</p><p className="mt-1.5 line-clamp-2 text-ink-muted">{f.weaknesses}</p></li>)}</ul>}
          </Panel>
        </Section>
        <Panel title="Recent sessions" flush={false}>
          {sessions.length === 0 ? <Empty art="sessions">No sessions yet.</Empty> : <ul>{sessions.map((s) => <li key={s.id} className="flex items-center gap-3 border-b border-line-soft py-2.5 text-[12.5px] last:border-b-0"><span className="tnum w-32 flex-none text-ink-faint">{s.startsAt ? fmtWhen(s.startsAt) : "—"}</span><span className="min-w-0 flex-1 text-ink-body">{sessionTitle(s.type, s.focus)}{s.mentor ? ` · ${nm(s.mentor.user.name)}` : ""}</span><StatusPill tone={SESSION_STATUS[s.status].tone}>{SESSION_STATUS[s.status].label}</StatusPill></li>)}</ul>}
        </Panel>
      </>
    );
  }

  // ─────────── Mocks ───────────
  function MocksTab() {
    const m = mocks!;
    const sm = m.summary;
    return (
      <>
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile tone="indigo" label="Finished" value={`${sm.finished} / ${m.rows.length}`} icon={<FileCheck2 />} />
          <StatTile tone="oxblood" label="Average score" value={sm.avgScore !== null ? `${sm.avgScore} / ${sm.avgMax}` : "—"} sub={sm.avgPct !== null ? `${sm.avgPct}% · best ${sm.bestScore} / ${sm.bestMax} (${sm.bestPct}%)` : "After the first mock"} icon={<Target />} />
          <StatTile tone="gold" label="Credits left" value={mockCredits} sub="Give more in the Credits tab" icon={<Wallet />} />
        </div>
        <Panel title="Score trend" flush={false}><PctTrend points={sm.trend.map((t) => ({ label: t.title, pct: t.pct, score: t.score, max: t.max }))} /></Panel>
        <Panel title="Every mock" flush={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-[12.5px]">
              <thead><tr className="border-b border-line">{["Mock", "Status", "Score", "Right / wrong / blank", "Time", "Tab switches", ""].map((h) => <th key={h} className="type-label px-2.5 py-2 text-ink-faint">{h}</th>)}</tr></thead>
              <tbody>
                {m.rows.map((r) => (
                  <tr key={r.mockId} className="border-b border-line-soft last:border-b-0">
                    <td className="px-2.5 py-3 font-medium text-ink">{r.title}{r.isTest && <span className="ml-1.5 rounded bg-gold-tint px-1.5 py-0.5 text-[10px] font-semibold text-gold-deep">TEST</span>}</td>
                    <td className="px-2.5 py-3">{r.state === "finished" ? <StatusPill tone="green">Finished {r.submittedAt ? when(r.submittedAt) : ""}</StatusPill> : r.state === "in-progress" ? <StatusPill tone="amber">Running</StatusPill> : <StatusPill tone="stone">Not started</StatusPill>}</td>
                    <td className="px-2.5 py-3">{r.state === "finished" ? <div className="w-28"><p className="tnum font-semibold text-ink">{r.score}<span className="font-normal text-ink-faint"> / {r.maxScore}</span> <span className="text-ink-faint">· {r.pct}%</span></p><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line-soft"><div className="h-full rounded-full bg-gradient-to-r from-oxblood to-gold" style={{ width: `${r.pct}%` }} /></div></div> : <span className="text-ink-faint">—</span>}</td>
                    <td className="tnum px-2.5 py-3 text-ink-muted">{r.state === "finished" ? <><b className="text-teal">{r.correct}</b> / <b className="text-oxblood">{r.wrong}</b> / {r.skipped}</> : "—"}</td>
                    <td className="tnum px-2.5 py-3 text-ink-muted">{r.state === "finished" ? `${mm(r.timeUsedSec ?? 0)} of ${r.durationMin}:00` : "—"}</td>
                    <td className="tnum px-2.5 py-3 text-ink-muted">{r.state === "finished" ? (r.tabSwitches ? <span className="font-semibold text-gold-deep">{r.tabSwitches}</span> : 0) : "—"}</td>
                    <td className="px-2.5 py-3"><div className="flex flex-wrap justify-end gap-1.5">{r.attemptId && r.state === "finished" && <Link href={`/admin/students/${id}/mocks/${r.attemptId}`} prefetch={false} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3 text-[12px] font-semibold text-ink-2 no-underline hover:border-ink hover:no-underline"><Eye className="size-3.5" aria-hidden />Analysis <ArrowRight className="size-3" aria-hidden /></Link>}{r.attemptId && <ResetAttemptButton attemptId={r.attemptId} title={r.title} finished={r.state === "finished"} />}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Section cols={420}>
          <Panel title="Sections, on average" flush={false}>{sm.sections.length ? <HBars items={sm.sections.map((s) => ({ label: s.name, value: s.pct, text: `${s.score} / ${s.max} · ${s.pct}%`, sub: `${s.correct}/${s.total} right` }))} /> : <p className="text-[12.5px] text-ink-faint">Appears after the first finished mock.</p>}</Panel>
          <Panel title="Topics to work on" flush={false}>{sm.weakTopics.length ? <HBars items={sm.weakTopics.map((t) => ({ label: t.name, value: 100 - t.pct, text: `${t.pct}% right`, sub: `${t.correct}/${t.total}` }))} tone="oxblood" /> : <p className="text-[12.5px] text-ink-faint">Nothing stands out yet.</p>}</Panel>
        </Section>
        {m.archived.length > 0 && (
          <Panel title="Reset attempts (kept for the record)" flush={false}>
            <ul className="flex flex-col divide-y divide-line-soft text-[12.5px]">{m.archived.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span><b className="text-ink">{a.mockTitle}</b> <span className="text-ink-faint">· scored {a.score ?? "—"} · reset {when(a.createdAt)}</span><span className="block text-[11.5px] text-ink-muted">{a.reason}</span></span><StatusPill tone={a.creditRestored ? "green" : "stone"}>{a.creditRestored ? "Credit given back" : "No credit change"}</StatusPill></li>)}</ul>
          </Panel>
        )}
      </>
    );
  }

  // ─────────── Credits ───────────
  async function CreditsTab() {
    const ledger = await db.creditLedger.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 60 });
    const tiles: CreditTile[] = CREDIT_KINDS.filter((k) => k.kind === "SNAP_MOCK" || k.kind === "SNAP_TEST_MOCK" || k.kind === "CAT_MOCK" || k.kind === "XAT_MOCK" || (creditSummary[k.kind as keyof typeof creditSummary]?.granted ?? 0) !== 0).map((k) => {
      const c = creditSummary[k.kind as keyof typeof creditSummary];
      return { kind: k.kind, label: k.label, tone: k.tone, granted: c?.granted ?? 0, available: c?.available ?? 0, reserved: c?.reserved ?? 0, used: c?.used ?? 0 };
    });
    return (
      <>
        <CreditManager userId={id} tiles={tiles} kinds={CREDIT_KINDS.map((k) => ({ kind: k.kind, label: k.label }))} />
        <Panel title="Credit history" flush={false}>
          {ledger.length === 0 ? <Empty>No credit changes yet.</Empty> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] border-collapse text-left text-[12.5px]"><thead><tr className="border-b border-line">{["When", "Credit", "What happened", "Change", "Note"].map((h) => <th key={h} className="type-label px-2.5 py-2 text-ink-faint">{h}</th>)}</tr></thead><tbody>
              {ledger.map((l) => <tr key={l.id} className="border-b border-line-soft last:border-b-0"><td className="tnum whitespace-nowrap px-2.5 py-2 text-ink-faint">{when(l.createdAt.toISOString())}</td><td className="px-2.5 py-2 text-ink-body">{CREDIT_LABEL[l.kind]}</td><td className="px-2.5 py-2 text-ink-muted">{({ GRANT: "Purchased or granted", ADJUST: "Admin change", RESERVE: "Held for a booking", CONSUME: "Used", RELEASE: "Given back" } as Record<string, string>)[l.type] ?? l.type}</td><td className={`tnum px-2.5 py-2 font-semibold ${l.delta > 0 ? "text-teal" : l.delta < 0 ? "text-oxblood" : "text-ink-faint"}`}>{l.delta > 0 ? "+" : ""}{l.delta || (l.reservedDelta ? `held ${l.reservedDelta > 0 ? "+" : ""}${l.reservedDelta}` : 0)}</td><td className="px-2.5 py-2 text-ink-muted">{l.reason ?? ""}</td></tr>)}
            </tbody></table></div>
          )}
        </Panel>
      </>
    );
  }

  // ─────────── Sessions & feedback ───────────
  async function FeedbackTab() {
    const [sessions, feedback] = await Promise.all([
      db.session.findMany({ where: { studentId: id }, orderBy: { startsAt: "desc" }, take: 20, include: { mentor: { include: { user: { select: { name: true } } } } } }),
      loadStudentFeedback(db, id, (t, f) => sessionTitle(t as never, f as never)),
    ]);
    return (
      <>
        <Panel title="Mentor feedback" flush={false}><FeedbackCards items={feedback} empty="No feedback yet. Everything a mentor writes about this student, with rubric scores, strengths and what to prepare, will appear here." /></Panel>
        <Panel title="Sessions" flush={false}>
          {sessions.length === 0 ? <Empty art="sessions">No sessions yet.</Empty> : <ul>{sessions.map((s) => <li key={s.id} className="flex items-center gap-3 border-b border-line-soft py-2.5 text-[12.5px] last:border-b-0"><span className="tnum w-32 flex-none text-ink-faint">{s.startsAt ? fmtWhen(s.startsAt) : "—"}</span><span className="min-w-0 flex-1 text-ink-body">{sessionTitle(s.type, s.focus)}{s.mentor ? ` · ${nm(s.mentor.user.name)}` : ""}</span><StatusPill tone={SESSION_STATUS[s.status].tone}>{SESSION_STATUS[s.status].label}</StatusPill></li>)}</ul>}
        </Panel>
        <Panel title="Book a session for this student" flush={false}>
          <p className="mb-3 text-[12.5px] leading-[1.5] text-ink-faint">Uses their own credit and the normal matching rules, and emails them the confirmation. No credit? Add one in the Credits tab first.</p>
          <BookForStudent studentId={id} />
        </Panel>
      </>
    );
  }

  // ─────────── Profile ───────────
  function ProfileTab() {
    return (
      <>
        <Panel title="About them" flush={false}>
          <dl className="grid gap-3.5 text-[13px]" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }}>
            {([
              ["Date of birth", p?.dob ? p.dob.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : null], ["Where from", [p?.city, p?.state].filter(Boolean).join(", ") || null], ["Exams", p?.examsAppearing?.join(", ")],
              ["10th", p?.tenthPercent != null ? `${p.tenthPercent}%${p.tenthBoard ? ` · ${p.tenthBoard}` : ""}${p.tenthYear ? ` · ${p.tenthYear}` : ""}` : null],
              ["12th", p?.twelfthPercent != null ? `${p.twelfthPercent}%${p.twelfthStream ? ` · ${p.twelfthStream}` : ""}${p.twelfthBoard ? ` · ${p.twelfthBoard}` : ""}${p.twelfthYear ? ` · ${p.twelfthYear}` : ""}` : null],
              ["College", [p?.college, p?.degree].filter(Boolean).join(" · ") || null], ["Graduated", [p?.gradYear, p?.gradScore].filter(Boolean).join(" · ") || null],
              ["Work experience", p?.workExMonths != null ? `${p.workExMonths} months${p.company ? ` · ${p.company}` : ""}${p.jobRole ? `, ${p.jobRole}` : ""}` : null],
              ["Target institutes", p?.targetInstitutes?.join(", ")], ["Weak areas", p?.weakAreas?.join(", ")],
            ] as [string, string | null | undefined][]).map(([k, v]) => <div key={k} className="rounded-xl bg-surface p-3"><dt className="type-label text-ink-faint">{k}</dt><dd className="mt-1 text-ink-body">{v || "—"}</dd></div>)}
          </dl>
          {p?.about && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-surface p-3.5 text-[13px] leading-[1.65] text-ink-2">{p.about}</p>}
        </Panel>
        <Panel title="Exam results and call letters" flush={false}><ProfileDocumentsView docs={student!.profileDocuments.map((d) => ({ id: d.id, kind: d.kind, title: d.title, year: d.year, score: d.score, note: d.note, hasFile: Boolean(d.fileKey) }))} empty="Nothing added yet." /></Panel>
        <Panel title="Calls tracked" flush={false}>{student!.calls.length === 0 ? <Empty>No calls tracked.</Empty> : <ul className="flex flex-col gap-1.5 text-[13px] text-ink-body">{student!.calls.map((c) => <li key={c.id} className="flex items-center gap-2"><GraduationCap className="size-4 text-ink-faint" aria-hidden />{c.institute}{c.interviewDate ? <span className="text-ink-faint"> · {fmtDate(c.interviewDate)}</span> : null}<span className="ml-auto"><StatusPill tone="stone">{CALL_OUTCOME[c.outcome]?.label ?? c.outcome}</StatusPill></span></li>)}</ul>}</Panel>
      </>
    );
  }

  // ─────────── Payments ───────────
  function PaymentsTab() {
    return (
      <>
        <Panel title="Orders" flush={false}>
          {orders.length === 0 ? <Empty>No orders.</Empty> : <ul>{orders.map((o) => <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft py-3 text-[12.5px] last:border-b-0"><span className="min-w-[180px] flex-1"><b className="text-ink">{o.product.name}</b><span className="block text-[11.5px] text-ink-faint">{when(o.createdAt.toISOString())}{o.earlyBird ? " · early bird" : ""}</span></span><StatusPill tone={o.status === "PAID" ? "green" : o.status === "CREATED" ? "stone" : o.status === "FAILED" ? "oxblood" : "amber"}>{o.status.replace("_", " ").toLowerCase()}</StatusPill><span className="tnum font-semibold text-ink">{formatPaise(o.amountPaise)}</span>{o.status === "PAID" && <RefundButton orderId={o.id} />}</li>)}</ul>}
        </Panel>
        <Panel title="Terms accepted" flush={false}><LegalRecord userId={id} role="STUDENT" /></Panel>
      </>
    );
  }
}

import Link from "next/link";
import clsx from "clsx";
import { ChevronRight, GraduationCap, MailOpen, MessageCircle, Search, UserPlus, Users } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { Avatar, Empty, StatusPill } from "@/components/portal/ui";
import { ExportLinks } from "@/components/admin/reassign-all";
import { ContactActions } from "@/components/admin/contact-actions";
import { StatTile } from "@/components/admin/viz/stat-tile";
import { nowMs } from "@/lib/datetime";
import { fmtTime, fmtWhen, relative } from "@/lib/format";
import { compactInr } from "@/lib/metrics";
import { STAGE_LABEL, journeyStage, journeySteps } from "@/lib/student-journey";
import { adminDb } from "@/server/demo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students" };
const PAGE = 40;
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "").trim() || "";

const VIEWS = [
  { key: "all", label: "Everyone" },
  { key: "waiting", label: "Awaiting your reply" },
  { key: "link", label: "Link not opened" },
  { key: "idle", label: "Never started a mock" },
  { key: "active", label: "Finished a mock" },
  { key: "free", label: "Not bought yet" },
  { key: "bought", label: "Bought" },
  { key: "suspended", label: "Suspended" },
] as const;
const SORTS = [
  { key: "new", label: "Newest first" },
  { key: "seen", label: "Recently active" },
  { key: "active", label: "Most mocks finished" },
  { key: "score", label: "Highest average score" },
  { key: "paid", label: "Paid the most" },
] as const;

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string; plan?: string; view?: string; sort?: string; page?: string }> }) {
  const db = await adminDb();
  const { q, plan, view: viewParam, sort: sortParam, page: pageParam } = await searchParams;
  const view = VIEWS.find((v) => v.key === viewParam)?.key ?? "all";
  const sort = SORTS.find((s) => s.key === sortParam)?.key ?? "new";

  const [students, plans] = await Promise.all([
    db.user.findMany({
      where: {
        role: "STUDENT",
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}),
        ...(plan ? { enrollments: { some: { status: "ACTIVE", product: { slug: plan } } } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 400,
      include: { studentProfile: { select: { welcomedAt: true, examsAppearing: true } }, enrollments: { where: { status: "ACTIVE" }, include: { product: { select: { name: true } } }, orderBy: { createdAt: "asc" } } },
    }),
    db.product.findMany({ where: { enrollments: { some: {} } }, select: { slug: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const ids = students.map((s) => s.id);
  const [attempts, finished, credits, paid, signups, chat, live] = await Promise.all([
    db.mockAttempt.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _count: { _all: true }, _max: { startedAt: true } }),
    db.mockAttempt.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: "SUBMITTED" }, _count: { _all: true }, _avg: { score: true }, _max: { submittedAt: true } }),
    db.creditLedger.groupBy({ by: ["userId"], where: { userId: { in: ids }, kind: { in: ["SNAP_MOCK", "SNAP_TEST_MOCK", "CAT_MOCK", "XAT_MOCK"] } }, _sum: { delta: true } }),
    db.order.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: { in: ["PAID", "PARTIALLY_REFUNDED"] } }, _sum: { amountPaise: true } }),
    db.auditLog.findMany({ where: { action: "auth.signup", entityId: { in: ids } }, select: { entityId: true, after: true } }),
    db.message.findMany({ where: { OR: [{ fromUserId: { in: ids } }, { toUserId: { in: ids } }] }, orderBy: { createdAt: "desc" }, take: 1500, select: { fromUserId: true, toUserId: true, createdAt: true } }),
    db.mockAttempt.findMany({ where: { userId: { in: ids }, status: "IN_PROGRESS", endsAt: { gt: new Date() } }, orderBy: { endsAt: "asc" }, select: { userId: true, startedAt: true, endsAt: true, mock: { select: { title: true } } } }),
  ]);
  const by = <T extends { userId: string | null }>(rows: T[]) => new Map(rows.map((r) => [r.userId, r]));
  const A = by(attempts), F = by(finished), C = by(credits), P = by(paid);
  const src = new Map(signups.map((a) => [a.entityId, (a.after ?? {}) as { campaign?: string; source?: string; exam?: string | null; fbclid?: boolean }]));
  // Per student: when they last wrote or were written to, and whether the last word was theirs (so it waits for your reply).
  const liveNow = new Map(live.map((a) => [a.userId, a]));
  const lastChat = new Map<string, { at: Date; theirs: boolean }>();
  const idSet = new Set(ids);
  for (const m of chat) {
    const other = idSet.has(m.fromUserId) ? m.fromUserId : m.toUserId;
    if (!lastChat.has(other)) lastChat.set(other, { at: m.createdAt, theirs: idSet.has(m.fromUserId) });
  }

  const rows = students.map((s) => {
    const fin = F.get(s.id);
    const started = A.get(s.id)?._count._all ?? 0;
    const finishedN = fin?._count._all ?? 0;
    const paidPaise = P.get(s.id)?._sum.amountPaise ?? 0;
    const openedLink = Boolean(s.emailVerified || s.studentProfile?.welcomedAt);
    const stage = journeyStage({ openedLink, startedMock: started > 0, finishedMock: finishedN > 0, bought: paidPaise > 0 });
    const times = [A.get(s.id)?._max.startedAt, fin?._max.submittedAt, lastChat.get(s.id)?.at, s.emailVerified, s.studentProfile?.welcomedAt].filter((d): d is Date => Boolean(d));
    const lastActive = times.length ? new Date(Math.max(...times.map((d) => d.getTime()))) : null;
    return {
      s, started, finished: finishedN, avg: fin?._avg.score ?? null, credits: C.get(s.id)?._sum.delta ?? 0, paid: paidPaise,
      openedLink, stage, steps: journeySteps({ openedLink, startedMock: started > 0, finishedMock: finishedN > 0, bought: paidPaise > 0 }),
      lastActive, waiting: Boolean(lastChat.get(s.id)?.theirs), from: src.get(s.id), live: liveNow.get(s.id),
    };
  });
  type Row = (typeof rows)[number];
  const inView = (r: Row, v: string) => v === "bought" ? r.paid > 0 : v === "free" ? r.paid === 0 : v === "active" ? r.finished > 0 : v === "idle" ? r.started === 0 : v === "link" ? r.stage === "link_not_opened" : v === "waiting" ? r.waiting : v === "suspended" ? r.s.status !== "ACTIVE" : true;
  const t = (d: Date | null) => d?.getTime() ?? 0;
  const shownAll = rows.filter((r) => inView(r, view)).sort((a, b) => sort === "active" ? b.finished - a.finished : sort === "score" ? (b.avg ?? -1) - (a.avg ?? -1) : sort === "paid" ? b.paid - a.paid : sort === "seen" ? t(b.lastActive) - t(a.lastActive) : b.s.createdAt.getTime() - a.s.createdAt.getTime());
  const pages = Math.max(1, Math.ceil(shownAll.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(pageParam) || 1));
  const shown = shownAll.slice((page - 1) * PAGE, page * PAGE);

  const weekAgo = nowMs() - 7 * 86_400_000;
  const total = rows.length;
  const newWeek = rows.filter((r) => r.s.createdAt.getTime() >= weekAgo).length;
  const opened = rows.filter((r) => r.openedLink || r.started > 0).length;
  const buyers = rows.filter((r) => r.paid > 0).length;
  const revenue = rows.reduce((n, r) => n + r.paid, 0);
  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, plan, view: view === "all" ? undefined : view, sort: sort === "new" ? undefined : sort, ...patch })) if (v) p.set(k, v);
    const str = p.toString();
    return `/admin/students${str ? `?${str}` : ""}`;
  };

  return (
    <PortalPage width="max-w-[1180px]">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="indigo" label="Students" value={total} sub={q || plan ? "Matching your search" : "All signed up"} icon={<Users />} />
        <StatTile tone="teal" label="New this week" value={newWeek} sub="Joined in the last 7 days" icon={<UserPlus />} />
        <StatTile tone="plum" label="Opened their login link" value={opened} sub={total ? `${Math.round((opened / total) * 100)}% of sign-ups` : "—"} icon={<MailOpen />} />
        <StatTile tone="oxblood" label="Have bought" value={buyers} sub={`${compactInr(revenue)} paid in all`} icon={<GraduationCap />} />
      </div>

      <form className="flex flex-wrap items-center gap-2" action="/admin/students">
        {view !== "all" && <input type="hidden" name="view" value={view} />}
        <div className="relative min-w-[220px] flex-1 md:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input name="q" defaultValue={q} placeholder="Search name, email or phone" className="min-h-11 w-full rounded-xl border border-line-strong bg-white pl-9 pr-3 text-[14px] text-ink shadow-xs" />
        </div>
        <select name="plan" aria-label="Filter by plan" defaultValue={plan ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-white px-3 text-[13px] text-ink shadow-xs"><option value="">All plans</option>{plans.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
        <select name="sort" aria-label="Sort" defaultValue={sort} className="min-h-11 rounded-xl border border-line-strong bg-white px-3 text-[13px] text-ink shadow-xs">{SORTS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select>
        <button type="submit" className="min-h-11 rounded-xl bg-ink px-5 text-[12.5px] font-semibold text-white shadow-xs hover:bg-ink-2">Apply</button>
        {(q || plan || view !== "all" || sort !== "new") && <Link href="/admin/students" className="inline-flex min-h-11 items-center px-2 text-[12.5px] font-medium text-ink-faint no-underline">Clear</Link>}
        <span className="ml-auto"><ExportLinks types={[{ type: "students", label: "Export students (CSV)" }, { type: "payments", label: "Export payments (CSV)" }]} /></span>
      </form>

      <nav aria-label="Views" className="admin-tabs -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        {VIEWS.map((v) => {
          const n = v.key === "all" ? total : rows.filter((r) => inView(r, v.key)).length;
          const hot = v.key === "waiting" && n > 0;
          return <Link key={v.key} href={href({ view: v.key === "all" ? undefined : v.key, page: undefined })} prefetch={false} aria-current={view === v.key ? "page" : undefined} className={clsx("whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none no-underline hover:no-underline", view === v.key ? "bg-ink text-white" : hot ? "border border-oxblood-line bg-oxblood-tint text-oxblood" : "border border-line bg-card text-ink-muted hover:border-ink")}>{v.label} <span className={view === v.key ? "text-white/70" : hot ? "text-oxblood" : "text-ink-faint"}>{n}</span></Link>;
        })}
      </nav>

      {shown.length === 0 ? <Empty art="search">No students match. {total === 0 ? "Students appear here as they sign up." : "Try another view or clear the search."}</Empty> : (
        <ul className="flex flex-col gap-2.5">
          {shown.map((r) => {
            const s = r.s;
            const label = nm(s.name) || s.email.split("@")[0];
            const stage = STAGE_LABEL[r.stage];
            const exam = r.from?.exam || s.studentProfile?.examsAppearing?.join(" + ") || "";
            const from = r.from?.campaign || r.from?.source || (r.from?.fbclid ? "Meta ad" : "");
            return (
              <li key={s.id} data-item className="group/row relative rounded-2xl">
                <Link href={`/admin/students/${s.id}`} prefetch={false} className="group grid items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-card p-3.5 text-inherit no-underline shadow-card transition-all hover:-translate-y-px hover:border-oxblood-line hover:shadow-lift hover:no-underline md:grid-cols-[minmax(230px,1.3fr)_minmax(210px,1.2fr)_minmax(120px,0.7fr)_minmax(120px,0.6fr)_auto]">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="relative flex-none"><Avatar name={label} size={44} />{r.waiting && <span aria-label="Awaiting your reply" className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-card bg-oxblood" />}</span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 truncate text-[14px] font-semibold text-ink">{label}{s.isDemo && <span className="rounded bg-line-soft px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-ink-faint">demo</span>}</span>
                      <span className="block truncate text-[12px] text-ink-faint">{s.email}</span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-ink-muted">{s.enrollments.length ? s.enrollments.map((e) => e.product.name).join(" · ") : [exam && `Prepping ${exam}`, from && `from ${from}`].filter(Boolean).join(" · ") || "Nothing bought yet"}</span>
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="flex gap-1" aria-hidden>{r.steps.map((st) => <span key={st.key} title={st.label} className={clsx("h-1.5 flex-1 rounded-full", st.done ? "bg-teal" : "bg-line")} />)}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1"><StatusPill tone={stage.tone}>{stage.label}</StatusPill>{r.waiting && <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-oxblood"><MessageCircle className="size-3.5" aria-hidden />Awaiting your reply</span>}</span>
                    {r.live && <span className="mt-1.5 block rounded-lg bg-gold-tint px-2.5 py-1.5 text-[11.5px] font-semibold leading-[1.4] text-gold-deep">Taking {r.live.mock.title} now · started {fmtTime(r.live.startedAt)} · ends {fmtTime(r.live.endsAt)} IST</span>}
                    <span className="mt-1 block text-[11.5px] leading-[1.45] text-ink-muted">Signed up {fmtWhen(s.createdAt)}{r.lastActive ? ` · active ${relative(r.lastActive)}` : " · no activity yet"}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] text-ink-faint"><b className="tnum text-[14px] text-ink">{r.finished}</b> finished{r.started > r.finished ? ` · ${r.started - r.finished} running` : ""}</span>
                    <span className="mt-0.5 block text-[11.5px] text-ink-muted">{r.avg !== null ? <>Average <b className="tnum text-ink">{r.avg.toFixed(1)}</b> marks</> : r.started ? "No score yet" : "No mock yet"}</span>
                  </span>
                  <span className="grid grid-cols-2 gap-2 text-center">
                    <span className="rounded-lg bg-gold-tint px-2 py-1.5"><b className="tnum block text-[15px] leading-none text-gold-deep">{Math.max(0, r.credits)}</b><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-gold-deep/80">credits</span></span>
                    <span className="rounded-lg bg-teal-tint px-2 py-1.5"><b className="tnum block text-[15px] leading-none text-teal">{compactInr(r.paid)}</b><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-teal/80">paid</span></span>
                  </span>
                  <span className="flex items-center gap-2 md:justify-end">{s.status !== "ACTIVE" && <StatusPill tone="oxblood">Suspended</StatusPill>}<ChevronRight aria-hidden className="size-4 flex-none text-ink-faint transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
                <ContactActions name={label} email={s.email} phone={s.phone} />
              </li>
            );
          })}
        </ul>
      )}
      {shownAll.length > 0 && (
        <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-faint">
          <span>Showing {(page - 1) * PAGE + 1} to {Math.min(page * PAGE, shownAll.length)} of {shownAll.length}{total === 400 ? " (the newest 400 sign-ups)" : ""}</span>
          {pages > 1 && (
            <span className="flex items-center gap-2">
              {page > 1 ? <Link href={href({ page: String(page - 1) })} prefetch={false} className="rounded-lg border border-line bg-card px-3.5 py-2 font-semibold text-ink no-underline hover:no-underline">Previous</Link> : <span className="px-3.5 py-2 opacity-40">Previous</span>}
              <span>Page {page} of {pages}</span>
              {page < pages ? <Link href={href({ page: String(page + 1) })} prefetch={false} className="rounded-lg border border-line bg-card px-3.5 py-2 font-semibold text-ink no-underline hover:no-underline">Next</Link> : <span className="px-3.5 py-2 opacity-40">Next</span>}
            </span>
          )}
        </nav>
      )}
    </PortalPage>
  );
}

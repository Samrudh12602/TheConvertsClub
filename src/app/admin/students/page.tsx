import Link from "next/link";
import clsx from "clsx";
import { ChevronRight, FileCheck2, GraduationCap, Search, UserPlus, Users } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { Avatar, Empty, StatusPill } from "@/components/portal/ui";
import { ExportLinks } from "@/components/admin/reassign-all";
import { StatTile } from "@/components/admin/viz/stat-tile";
import { nowMs } from "@/lib/datetime";
import { fmtDate } from "@/lib/format";
import { compactInr } from "@/lib/metrics";
import { adminDb } from "@/server/demo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students" };
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";

const VIEWS = [
  { key: "all", label: "Everyone" },
  { key: "bought", label: "Bought" },
  { key: "free", label: "Not bought yet" },
  { key: "active", label: "Finished a mock" },
  { key: "idle", label: "Never started a mock" },
  { key: "suspended", label: "Suspended" },
] as const;
const SORTS = [
  { key: "new", label: "Newest first" },
  { key: "active", label: "Most mocks finished" },
  { key: "score", label: "Highest average score" },
  { key: "paid", label: "Paid the most" },
  { key: "seen", label: "Recently active" },
] as const;

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string; plan?: string; view?: string; sort?: string }> }) {
  const db = await adminDb();
  const { q, plan, view: viewParam, sort: sortParam } = await searchParams;
  const view = VIEWS.find((v) => v.key === viewParam)?.key ?? "all";
  const sort = SORTS.find((s) => s.key === sortParam)?.key ?? "new";

  const [students, plans] = await Promise.all([
    db.user.findMany({
      where: {
        role: "STUDENT",
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {}),
        ...(plan ? { enrollments: { some: { status: "ACTIVE", product: { slug: plan } } } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 300,
      include: { studentProfile: { select: { college: true, state: true } }, enrollments: { where: { status: "ACTIVE" }, include: { product: { select: { name: true } } }, orderBy: { createdAt: "asc" } } },
    }),
    db.product.findMany({ where: { enrollments: { some: {} } }, select: { slug: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const ids = students.map((s) => s.id);
  const [attempts, finished, credits, paid] = await Promise.all([
    db.mockAttempt.groupBy({ by: ["userId"], where: { userId: { in: ids } }, _count: { _all: true }, _max: { startedAt: true } }),
    db.mockAttempt.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: "SUBMITTED" }, _count: { _all: true }, _avg: { score: true } }),
    db.creditLedger.groupBy({ by: ["userId"], where: { userId: { in: ids }, kind: { in: ["SNAP_MOCK", "SNAP_TEST_MOCK", "CAT_MOCK", "XAT_MOCK"] } }, _sum: { delta: true } }),
    db.order.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: { in: ["PAID", "PARTIALLY_REFUNDED"] } }, _sum: { amountPaise: true } }),
  ]);
  const by = <T extends { userId: string | null }>(rows: T[]) => new Map(rows.map((r) => [r.userId, r]));
  const A = by(attempts), F = by(finished), C = by(credits), P = by(paid);

  const rows = students.map((s) => {
    const fin = F.get(s.id);
    const last = A.get(s.id)?._max.startedAt ?? null;
    return {
      s, started: A.get(s.id)?._count._all ?? 0, finished: fin?._count._all ?? 0, avg: fin?._avg.score ?? null,
      credits: C.get(s.id)?._sum.delta ?? 0, paid: P.get(s.id)?._sum.amountPaise ?? 0, last,
    };
  });
  const shown = rows
    .filter((r) => (view === "bought" ? r.paid > 0 : view === "free" ? r.paid === 0 : view === "active" ? r.finished > 0 : view === "idle" ? r.started === 0 : view === "suspended" ? r.s.status !== "ACTIVE" : true))
    .sort((a, b) => (sort === "active" ? b.finished - a.finished : sort === "score" ? (b.avg ?? -1) - (a.avg ?? -1) : sort === "paid" ? b.paid - a.paid : sort === "seen" ? (b.last?.getTime() ?? 0) - (a.last?.getTime() ?? 0) : b.s.createdAt.getTime() - a.s.createdAt.getTime()));

  const weekAgo = nowMs() - 7 * 86_400_000;
  const total = rows.length;
  const newWeek = rows.filter((r) => r.s.createdAt.getTime() >= weekAgo).length;
  const buyers = rows.filter((r) => r.paid > 0).length;
  const active = rows.filter((r) => r.finished > 0).length;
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
        <StatTile tone="oxblood" label="Have bought" value={buyers} sub={total ? `${Math.round((buyers / total) * 100)}% of students` : "—"} icon={<GraduationCap />} />
        <StatTile tone="gold" label="Finished a mock" value={active} sub={`${compactInr(revenue)} paid in all`} icon={<FileCheck2 />} />
      </div>

      <form className="flex flex-wrap items-center gap-2" action="/admin/students">
        {view !== "all" && <input type="hidden" name="view" value={view} />}
        <div className="relative min-w-[220px] flex-1 md:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input name="q" defaultValue={q} placeholder="Search name or email" className="min-h-11 w-full rounded-xl border border-line-strong bg-white pl-9 pr-3 text-[14px] text-ink shadow-xs" />
        </div>
        <select name="plan" aria-label="Filter by plan" defaultValue={plan ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-white px-3 text-[13px] text-ink shadow-xs"><option value="">All plans</option>{plans.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
        <select name="sort" aria-label="Sort" defaultValue={sort} className="min-h-11 rounded-xl border border-line-strong bg-white px-3 text-[13px] text-ink shadow-xs">{SORTS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}</select>
        <button type="submit" className="min-h-11 rounded-xl bg-ink px-5 text-[12.5px] font-semibold text-white shadow-xs hover:bg-ink-2">Apply</button>
        {(q || plan || view !== "all" || sort !== "new") && <Link href="/admin/students" className="inline-flex min-h-11 items-center px-2 text-[12.5px] font-medium text-ink-faint no-underline">Clear</Link>}
        <span className="ml-auto"><ExportLinks types={[{ type: "students", label: "Export students (CSV)" }, { type: "payments", label: "Export payments (CSV)" }]} /></span>
      </form>

      <nav aria-label="Views" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        {VIEWS.map((v) => {
          const n = v.key === "all" ? total : rows.filter((r) => (v.key === "bought" ? r.paid > 0 : v.key === "free" ? r.paid === 0 : v.key === "active" ? r.finished > 0 : v.key === "idle" ? r.started === 0 : r.s.status !== "ACTIVE")).length;
          return <Link key={v.key} href={href({ view: v.key === "all" ? undefined : v.key })} prefetch={false} aria-current={view === v.key ? "page" : undefined} className={clsx("whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none no-underline hover:no-underline", view === v.key ? "bg-ink text-white" : "border border-line bg-card text-ink-muted hover:border-ink")}>{v.label} <span className={view === v.key ? "text-white/70" : "text-ink-faint"}>{n}</span></Link>;
        })}
      </nav>

      {shown.length === 0 ? <Empty art="search">No students match. {total === 0 ? "Students appear here as they sign up." : "Try another view or clear the search."}</Empty> : (
        <ul className="flex flex-col gap-2.5">
          {shown.map((r) => {
            const s = r.s;
            return (
              <li key={s.id}>
                <Link href={`/admin/students/${s.id}`} prefetch={false} className="group grid items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-card p-3.5 text-inherit no-underline shadow-card transition-all hover:-translate-y-px hover:border-oxblood-line hover:shadow-lift hover:no-underline md:grid-cols-[minmax(220px,1.4fr)_minmax(150px,1fr)_minmax(130px,0.8fr)_minmax(90px,0.5fr)_auto]">
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar name={nm(s.name)} size={44} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 truncate text-[14px] font-semibold text-ink">{nm(s.name)}{s.isDemo && <span className="rounded bg-line-soft px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-ink-faint">demo</span>}</span>
                      <span className="block truncate text-[12px] text-ink-faint">{s.email}</span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-ink-muted">{s.enrollments.length ? s.enrollments.map((e) => e.product.name).join(" · ") : "Nothing bought yet"}</span>
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-baseline justify-between text-[11px] text-ink-faint"><span>Mocks</span><span><b className="tnum text-ink">{r.finished}</b> finished{r.started > r.finished ? ` · ${r.started - r.finished} running` : ""}</span></span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line-soft"><span className="block h-full rounded-full bg-gradient-to-r from-indigo to-[#6a68c8]" style={{ width: `${r.started ? Math.round((r.finished / r.started) * 100) : 0}%` }} /></span>
                    <span className="mt-1 block text-[11.5px] text-ink-muted">{r.avg !== null ? <>Average <b className="tnum text-ink">{r.avg.toFixed(1)}</b> marks</> : "No finished mock yet"}</span>
                  </span>
                  <span className="grid grid-cols-2 gap-2 text-center">
                    <span className="rounded-lg bg-gold-tint px-2 py-1.5"><b className="tnum block text-[15px] leading-none text-gold-deep">{Math.max(0, r.credits)}</b><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-gold-deep/80">credits</span></span>
                    <span className="rounded-lg bg-teal-tint px-2 py-1.5"><b className="tnum block text-[15px] leading-none text-teal">{compactInr(r.paid)}</b><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-teal/80">paid</span></span>
                  </span>
                  <span className="text-[11.5px] leading-[1.45] text-ink-faint"><span className="block">Joined {fmtDate(s.createdAt)}</span><span className="block">{r.last ? `Last mock ${fmtDate(r.last)}` : "No mock yet"}</span></span>
                  <span className="flex items-center gap-2 md:justify-end"><StatusPill tone={s.status === "ACTIVE" ? "green" : "oxblood"}>{s.status === "ACTIVE" ? "Active" : "Suspended"}</StatusPill><ChevronRight aria-hidden className="size-4 flex-none text-ink-faint transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {shown.length > 0 && <p className="text-center text-[11.5px] text-ink-faint">Showing {shown.length} of {total}{total === 300 ? "+ (the newest 300)" : ""}.</p>}
    </PortalPage>
  );
}

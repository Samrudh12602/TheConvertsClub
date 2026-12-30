import Link from "next/link";
import clsx from "clsx";
import { ChevronDown, Clock, Gift, Search, Star, UserPlus, Users, Wallet } from "lucide-react";
import { Tilt3D } from "@/components/fx/tilt3d";
import { PortalPage } from "@/components/portal/portal-page";
import { Avatar, Empty, Panel, StatusPill } from "@/components/portal/ui";
import { AddMentorTabs } from "@/components/admin/add-mentor-tabs";
import { MentorModeCard } from "@/components/admin/admin-schedule";
import { StatTile } from "@/components/admin/viz/stat-tile";
import { compactInr } from "@/lib/metrics";
import { getSettings } from "@/lib/settings-db";
import { adminDb } from "@/server/demo";
import { mentorQuality, qualityFlags } from "@/server/mentor-quality";
import { currentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentors" };
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";

const VIEWS = [{ key: "all", label: "Everyone" }, { key: "active", label: "Active" }, { key: "paused", label: "Paused or left" }, { key: "senior", label: "Senior" }, { key: "attention", label: "Needs attention" }] as const;

export default async function MentorsPage({ searchParams }: { searchParams: Promise<{ q?: string; view?: string }> }) {
  const db = await adminDb();
  const { q, view: viewParam } = await searchParams;
  const view = VIEWS.find((v) => v.key === viewParam)?.key ?? "all";
  const mentors = await db.mentorProfile.findMany({
    where: { isAdminMentor: false, ...(q ? { user: { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } } : {}) },
    orderBy: [{ status: "asc" }, { tier: "asc" }],
    include: { user: { select: { name: true, email: true } }, _count: { select: { sessions: { where: { status: { in: ["CONFIRMED", "REQUESTED"] } } } } } },
  });
  const now = new Date();
  const weekEnd = new Date(now.getTime() + 7 * 86_400_000);
  const stats = await Promise.all(mentors.map(async (m) => {
    const [open, booked, accrued, referrals] = await Promise.all([
      db.slot.count({ where: { mentorId: m.id, startsAt: { gte: now, lt: weekEnd }, status: { in: ["OPEN", "HELD"] } } }),
      db.slot.count({ where: { mentorId: m.id, startsAt: { gte: now, lt: weekEnd }, status: "BOOKED" } }),
      db.payoutAccrual.aggregate({ where: { mentorId: m.id, status: { in: ["ACCRUED", "APPROVED"] } }, _sum: { amountPaise: true } }),
      db.order.count({ where: { coupon: { mentorId: m.id }, status: { in: ["PAID", "REFUNDED", "PARTIALLY_REFUNDED"] } } }),
    ]);
    return { open, booked, accrued: accrued._sum.amountPaise ?? 0, referrals };
  }));

  const [viewer, settings] = await Promise.all([currentUser(), getSettings()]);
  const quality = new Map((await mentorQuality(Boolean(viewer?.isDemo), settings.feedbackDueHours)).map((x) => [x.mentorId, x]));
  const rows = mentors.map((m, i) => { const ql = quality.get(m.id) ?? null; return { m, st: stats[i], ql, flags: ql ? qualityFlags(ql) : [] }; });
  const shown = rows.filter((r) => (view === "active" ? r.m.status === "ACTIVE" : view === "paused" ? r.m.status !== "ACTIVE" : view === "senior" ? r.m.tier === "SENIOR" : view === "attention" ? r.flags.length > 0 : true));

  const active = rows.filter((r) => r.m.status === "ACTIVE").length;
  const booked = rows.reduce((n, r) => n + r.st.booked, 0);
  const slots = rows.reduce((n, r) => n + r.st.booked + r.st.open, 0);
  const pending = rows.reduce((n, r) => n + r.st.accrued, 0);
  const rated = [...quality.values()].filter((x) => x.ratingAvg !== null && x.ratings > 0);
  const avgRating = rated.length ? rated.reduce((n, x) => n + (x.ratingAvg as number) * x.ratings, 0) / rated.reduce((n, x) => n + x.ratings, 0) : null;
  const href = (v: string) => { const p = new URLSearchParams(); if (q) p.set("q", q); if (v !== "all") p.set("view", v); const str = p.toString(); return `/admin/mentors${str ? `?${str}` : ""}`; };
  const count = (v: (typeof VIEWS)[number]["key"]) => (v === "all" ? rows.length : v === "active" ? active : v === "paused" ? rows.filter((r) => r.m.status !== "ACTIVE").length : v === "senior" ? rows.filter((r) => r.m.tier === "SENIOR").length : rows.filter((r) => r.flags.length > 0).length);

  return (
    <PortalPage width="max-w-[1180px]">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="indigo" label="Mentors" value={rows.length} sub={`${active} active`} icon={<Users />} />
        <StatTile tone="teal" label="Booked this week" value={booked} sub={slots ? `of ${slots} published hours` : "No hours published"} icon={<Clock />} />
        <StatTile tone="gold" label="Average rating" value={avgRating !== null ? `★ ${avgRating.toFixed(1)}` : "—"} sub={rated.length ? "Last 30 days" : "Appears after ratings"} icon={<Star />} />
        <StatTile tone="oxblood" label="Pending pay" value={compactInr(pending)} sub="Accrued, not yet paid out" icon={<Wallet />} />
      </div>

      <details className="group rounded-2xl border border-line bg-card shadow-card" open={rows.length === 0}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5">
          <span className="flex items-center gap-2.5"><span className="flex size-8 items-center justify-center rounded-xl bg-oxblood-tint text-oxblood"><UserPlus className="size-4" aria-hidden /></span><span><span className="block text-[13.5px] font-bold text-ink">Add or invite a mentor</span><span className="block text-[11.5px] text-ink-faint">Invite by email, or add one directly</span></span></span>
          <ChevronDown className="size-4 text-ink-faint transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="border-t border-line-soft p-4"><AddMentorTabs /></div>
      </details>

      {viewer && !viewer.isDemo && (
        <Panel title="Your mentor mode" flush={false}>
          <MentorModeCard state={viewer.mentorProfile?.isAdminMentor ? (viewer.mentorProfile.status === "ACTIVE" ? "on" : "paused") : "off"} />
        </Panel>
      )}

      <form className="flex flex-wrap items-center gap-2" action="/admin/mentors">
        {view !== "all" && <input type="hidden" name="view" value={view} />}
        <div className="relative min-w-[220px] flex-1 md:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input name="q" defaultValue={q} placeholder="Search name or email" className="min-h-11 w-full rounded-xl border border-line-strong bg-white pl-9 pr-3 text-[14px] text-ink shadow-xs" />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-ink px-5 text-[12.5px] font-semibold text-white shadow-xs hover:bg-ink-2">Search</button>
        {q && <Link href="/admin/mentors" className="inline-flex min-h-11 items-center px-2 text-[12.5px] font-medium text-ink-faint no-underline">Clear</Link>}
      </form>
      <nav aria-label="Views" className="admin-tabs -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        {VIEWS.map((v) => <Link key={v.key} href={href(v.key)} prefetch={false} aria-current={view === v.key ? "page" : undefined} className={clsx("whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none no-underline hover:no-underline", view === v.key ? "bg-ink text-white" : "border border-line bg-card text-ink-muted hover:border-ink")}>{v.label} <span className={view === v.key ? "text-white/70" : "text-ink-faint"}>{count(v.key)}</span></Link>)}
      </nav>

      {shown.length === 0 ? <Empty art="search">{rows.length === 0 ? "No mentors yet. Invite your first one above." : "No mentors match this view."}</Empty> : (
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(330px, 100%), 1fr))" }}>
          {shown.map(({ m, st, ql, flags }) => {
            const total = st.open + st.booked;
            const hasPhoto = m.photoKey || m.photoUrl;
            const onTime = ql && ql.feedbackTotal ? Math.round((ql.feedbackOnTime / ql.feedbackTotal) * 100) : null;
            return (
              <Tilt3D key={m.id} max={4} className="rounded-2xl">
              <Link data-item href={`/admin/mentors/${m.id}`} prefetch={false} className="group flex h-full flex-col gap-3.5 overflow-hidden rounded-2xl border border-line bg-card p-4 text-inherit no-underline shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-oxblood-line hover:shadow-lift hover:no-underline">
                <div className="flex items-start gap-3">
                  {hasPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element -- private/dynamic source, not an optimizable static asset
                    <img src={m.photoKey ? `/api/mentor-photo/${m.id}` : m.photoUrl!} alt="" className="size-14 flex-none rounded-2xl object-cover ring-2 ring-white shadow-card" />
                  ) : (
                    <Avatar name={nm(m.user.name)} size={56} className="!rounded-2xl" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[16px] font-bold leading-[1.25] text-ink">{nm(m.user.name)}</p>
                    <p className="mt-0.5 truncate text-[12px] text-ink-faint">{m.college ?? "—"}{m.batchYear ? `, ${m.batchYear}` : ""}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-white", m.tier === "SENIOR" ? "bg-gradient-to-r from-gold to-[#d4a04a]" : "bg-brand")}>{m.tier}</span>
                      <StatusPill tone={m.status === "ACTIVE" ? "green" : m.status === "PAUSED" ? "amber" : "stone"}>{m.status === "ACTIVE" ? "Active" : m.status === "PAUSED" ? "Paused" : "Left"}</StatusPill>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <span className="rounded-xl bg-gold-tint px-2 py-2"><b className="tnum block text-[16px] leading-none text-gold-deep">{ql?.ratingAvg ? `★ ${ql.ratingAvg.toFixed(1)}` : "—"}</b><span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-gold-deep/80">{ql?.ratings ? `${ql.ratings} rating${ql.ratings === 1 ? "" : "s"}` : "rating"}</span></span>
                  <span className="rounded-xl bg-teal-tint px-2 py-2"><b className="tnum block text-[16px] leading-none text-teal">{ql?.completed ?? 0}</b><span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-teal/80">done, 30d</span></span>
                  <span className={clsx("rounded-xl px-2 py-2", onTime !== null && onTime < 80 ? "bg-oxblood-tint" : "bg-indigo-tint")}><b className={clsx("tnum block text-[16px] leading-none", onTime !== null && onTime < 80 ? "text-oxblood" : "text-indigo")}>{onTime !== null ? `${onTime}%` : "—"}</b><span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide opacity-70">on time</span></span>
                </div>
                <div>
                  <div className="flex justify-between text-[11.5px] text-ink-faint"><span>This week</span><span className="tnum"><b className="text-ink">{st.booked}</b> / {total || 0} booked</span></div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line-soft"><div className="h-full rounded-full bg-gradient-to-r from-oxblood to-oxblood-hover transition-[width] duration-700" style={{ width: `${total ? (st.booked / total) * 100 : 0}%` }} /></div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3 text-[11.5px]">
                  <span className="text-ink-faint">{m._count.sessions} upcoming</span>
                  <span className="tnum font-semibold text-ink">{compactInr(st.accrued)} pending</span>
                  {st.referrals > 0 && <span className="inline-flex items-center gap-1 font-semibold text-oxblood"><Gift className="size-3.5" aria-hidden />{st.referrals} referred</span>}
                </div>
                {flags.length > 0 && <div className="flex flex-wrap gap-1.5">{flags.map((f) => <StatusPill key={f} tone="amber">{f}</StatusPill>)}</div>}
              </Link>
              </Tilt3D>
            );
          })}
        </div>
      )}
    </PortalPage>
  );
}

import { PortalPage } from "@/components/portal/portal-page";
import { Empty, StatusPill } from "@/components/portal/ui";
import { ReviewAssignPicker } from "@/components/admin/review-assign";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { adminDb } from "@/server/demo";
import { relative } from "@/lib/format";
import { REVIEW_LABEL, REVIEW_STATUS } from "@/lib/labels";
import { serviceForReview } from "@/server/payroll";

export const dynamic = "force-dynamic";
export const metadata = { title: "WAT & SOP reviews" };
const nm = (n?: string | null) => n?.replace(/\s*\(demo.*?\)/, "") ?? "—";
const FILTERS = [["all", "All"], ["overdue", "Overdue"]] as const;

export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const db = await adminDb();
  const { filter = "all" } = await searchParams;
  const now = new Date();
  const reviews = await db.review.findMany({
    where: { status: { not: "COMPLETED" }, ...(filter === "overdue" ? { dueAt: { lt: now } } : {}) },
    orderBy: { dueAt: "asc" },
    include: { student: { select: { name: true } }, assignedMentor: { include: { user: { select: { name: true } } } } },
  });
  const [openCount, overdueCount] = await Promise.all([db.review.count({ where: { status: { not: "COMPLETED" } } }), db.review.count({ where: { status: { not: "COMPLETED" }, dueAt: { lt: now } } })]);
  const mentorRows = await db.mentorProfile.findMany({ where: { status: "ACTIVE" }, include: { user: { select: { name: true } } } });
  const rates = await db.payRate.findMany();
  const eligible = (kind: (typeof reviews)[number]["kind"]) => {
    const service = serviceForReview(kind);
    const tiers = new Set(rates.filter((r) => r.service === service).map((r) => r.tier));
    return mentorRows.filter((m) => tiers.has(m.tier)).map((m) => ({ id: m.id, label: nm(m.user.name) }));
  };

  return (
    <PortalPage width="max-w-[900px]">
      <FilterTabs label="Filter" current={filter} tabs={FILTERS.map(([id, label]) => ({ id, label, href: `/admin/reviews?filter=${id}`, count: id === "all" ? openCount : overdueCount, hot: id === "overdue" && overdueCount > 0 }))} />
      {reviews.length === 0 ? <Empty>Nothing here.</Empty> : reviews.map((r) => {
        const overdue = r.dueAt < now;
        const st = overdue ? { label: "Overdue", tone: "oxblood" as const } : REVIEW_STATUS[r.status];
        return (
          <div key={r.id} data-item className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-3.5 shadow-card">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">{nm(r.student.name)} · {REVIEW_LABEL[r.kind]}</p>
              <p className="mt-0.5 text-[11.5px] text-ink-faint">{r.fileName ?? "Pasted text"} · due {relative(r.dueAt)}{r.assignedMentor ? ` · assigned to ${nm(r.assignedMentor.user.name)}` : ""}</p>
            </div>
            <StatusPill tone={st.tone}>{st.label}</StatusPill>
            <ReviewAssignPicker reviewId={r.id} options={eligible(r.kind)} currentId={r.assignedMentorId} />
          </div>
        );
      })}
    </PortalPage>
  );
}

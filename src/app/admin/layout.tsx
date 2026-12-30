import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { enterStudentModeAction } from "@/app/student-mode-actions";
import { AdminCommand } from "@/components/admin/shell/command";
import { AdminHero } from "@/components/admin/shell/hero";
import { LookProvider } from "@/components/admin/shell/look";
import { AdminSidebar } from "@/components/admin/shell/sidebar";
import { AdminTopbar } from "@/components/admin/shell/topbar";
import { UserChip } from "@/components/portal/user-chip";
import { LOOK_COOKIE, parseLook } from "@/lib/admin-look";
import { navCounts } from "@/server/admin-counts";
import { CALL_TYPES } from "@/lib/session-kind";
import { adminDb } from "@/server/demo";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: { default: "Admin console", template: "%s · The Converts Club" }, robots: { index: false, follow: false } };

const switcher = "inline-flex min-h-9 items-center rounded-lg border border-line-strong bg-white px-2.5 text-[11.5px] font-semibold text-ink no-underline hover:border-ink hover:no-underline";
const alertPill = "inline-flex min-h-9 items-center gap-[7px] rounded-lg border border-oxblood-line bg-oxblood-tint px-2.5 text-[11.5px] font-semibold leading-none text-oxblood no-underline hover:no-underline";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const db = await adminDb();
  const now = new Date();
  const [counts, jar, overdueCount, overdueReviewCount] = await Promise.all([
    navCounts(user.isDemo), cookies(),
    db.session.count({ where: { status: "CONFIRMED", type: { notIn: CALL_TYPES }, startsAt: { lt: now }, feedback: null } }),
    db.review.count({ where: { status: { not: "COMPLETED" }, dueAt: { lt: now } } }),
  ]);
  const look = parseLook(jar.get(LOOK_COOKIE)?.value);
  return (
    <LookProvider initial={look}>
      <AdminSidebar counts={counts} />
      <AdminCommand />
      <div className="admin-main flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <AdminTopbar>
          <form action={enterStudentModeAction}><button type="submit" className={switcher}>Student mode →</button></form>
          {user.mentorProfile?.isAdminMentor && user.mentorProfile.status === "ACTIVE" && <Link href="/mentor" className={switcher}>Mentor mode →</Link>}
          {overdueCount > 0 && <Link href="/admin/sessions?filter=overdue" className={alertPill}><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-oxblood" />{overdueCount} feedback overdue</Link>}
          {overdueReviewCount > 0 && <Link href="/admin/reviews?filter=overdue" className={alertPill}><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-oxblood" />{overdueReviewCount} review{overdueReviewCount === 1 ? "" : "s"} overdue</Link>}
          <UserChip name={user.name} userId={user.id} avatarKey={user.avatarKey} profileHref="/admin/profile" />
        </AdminTopbar>
        <AdminHero counts={counts} />
        <div className="admin-content flex flex-1 flex-col">{children}</div>
      </div>
    </LookProvider>
  );
}

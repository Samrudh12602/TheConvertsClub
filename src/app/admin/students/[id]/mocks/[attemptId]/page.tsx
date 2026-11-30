import { notFound } from "next/navigation";
import { MockResultViewV2 } from "@/components/mocks/result-view-v2";
import { db } from "@/lib/db";
import { loadResult } from "@/server/mocks";
import { requireAdmin } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mock analysis" };

/** The same analysis the student sees for one of their finished mocks, opened by the admin from the student's page. */
export default async function AdminMockResult({ params }: { params: Promise<{ id: string; attemptId: string }> }) {
  await requireAdmin();
  const { id, attemptId } = await params;
  const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, user: { select: { name: true, email: true } } } });
  if (!att || att.userId !== id) notFound();
  const r = await loadResult(id, attemptId);
  if (!r) notFound();
  const name = (att.user.name ?? att.user.email).replace(/\s*\(demo.*?\)/, "");
  return <MockResultViewV2 r={r} adminViewing={{ name, backHref: `/admin/students/${id}?tab=mocks` }} />;
}

import { notFound, redirect } from "next/navigation";
import { MockResultView } from "@/components/mocks/result-view";
import { loadResult } from "@/server/mocks";
import { db } from "@/lib/db";
import { requireStudent } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mock analysis" };

export default async function MockResultPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const user = await requireStudent();
  const { attemptId } = await params;
  const r = await loadResult(user.id, attemptId);
  if (!r) {
    const att = await db.mockAttempt.findUnique({ where: { id: attemptId }, select: { userId: true, mock: { select: { slug: true } } } });
    if (att && att.userId === user.id) redirect(`/exam/${att.mock.slug}`); // still in progress
    notFound();
  }
  return <MockResultView r={r} />;
}

import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { MockResultViewV2 } from "@/components/mocks/result-view-v2";
import { ReviewCallCard } from "@/components/mocks/review-call-card";
import { getProduct } from "@/lib/catalog";
import { REVIEW_CALL_SLUG } from "@/lib/guidance";
import { formatPaise } from "@/lib/money";
import { priceView } from "@/lib/pricing";
import { sendFreeMockPitch } from "@/server/automations";
import { openReviewCall } from "@/server/review-call";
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
  // The moment a student sees the result of a free test mock, they are emailed the pitch (their score and every pack). After the page is sent, once per exam.
  if (r.mock.isTest) after(async () => { await sendFreeMockPitch(attemptId); });
  // The review call is offered under the score while the product is switched on (Admin > Products). Never allowed to break the result page.
  const offer = await Promise.all([getProduct(REVIEW_CALL_SLUG), openReviewCall(user.id)]).catch(() => [null, null] as const);
  const [product, open] = offer;
  const card = product || open ? <ReviewCallCard price={product ? formatPaise(priceView(product).payablePaise) : ""} minutes={15} mockTitle={r.mock.title} open={Boolean(open)} /> : null;
  return <MockResultViewV2 r={r} afterScore={card} />;
}

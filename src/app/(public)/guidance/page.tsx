import type { Metadata } from "next";
import { GuidancePageV2 } from "@/components/site/guidance-v2";
import { PageShell } from "@/components/fx/shell";
import { getProduct } from "@/lib/catalog";
import { getPolicy } from "@/lib/settings-db";

export const metadata: Metadata = {
  title: "One-to-one guidance calls",
  description: "A focused one-to-one video call on your exam plan, your interview preparation and the colleges that fit your profile. From ₹199.",
};
export const dynamic = "force-dynamic";

export default async function Page() {
  const [guide, strategy, policy] = await Promise.all([getProduct("guidance-call"), getProduct("strategy-call"), getPolicy()]);
  return (
    <PageShell rail={[{ id: "top", label: "Start" }, { id: "which", label: "Which call" }, { id: "calls", label: "The calls" }, { id: "faq", label: "Questions" }]}>
      <GuidancePageV2 p={{ guide, strategy }} refundHours={policy.refundWindowHours} />
    </PageShell>
  );
}

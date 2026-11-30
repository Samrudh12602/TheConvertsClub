import type { Metadata } from "next";
import { MockResultViewV2 } from "@/components/mocks/result-view-v2";
import { ReviewCallCard } from "@/components/mocks/review-call-card";
import { sampleResult } from "@/lib/mock-sample";

export const metadata: Metadata = { title: "Analysis prototype", robots: { index: false, follow: false } };

/** PROTOTYPE (lives only on the analysis-redesign branch, never on main): the redesigned analysis page, on an invented sample attempt. */
export default function AnalysisPreview() {
  const r = sampleResult();
  return (
    <div className="min-h-screen bg-paper">
      <div className="bg-gold-tint px-5 py-2.5 text-center text-[12.5px] font-medium text-gold-deep">Prototype with an invented sample attempt. Nothing here is a real student or a real paper. <a href="/analysis-preview/pdf" className="font-bold underline">Open the sample PDF</a></div>
      <MockResultViewV2 r={r} afterScore={<ReviewCallCard price="₹50" minutes={15} mockTitle={r.mock.title} open={false} />} />
    </div>
  );
}

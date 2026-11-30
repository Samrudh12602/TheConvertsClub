import { readFileSync } from "node:fs";
import { MockResultViewV2 } from "@/components/mocks/result-view-v2";
import { ReviewCallCard } from "@/components/mocks/review-call-card";
import type { ResultView } from "@/server/mocks";

export const dynamic = "force-dynamic";
const DIR = "/private/tmp/claude-501/-Users-samrudhdhaimodkar-convert-club/ca176b8f-9950-4ad7-8ec4-13da51133d74/scratchpad";

/** LOCAL PROTOTYPE ONLY (never committed): the new analysis, drawn from a real finished attempt. */
export default async function Preview({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams;
  const r = JSON.parse(readFileSync(`${DIR}/result-${f === "strong" ? "strong" : "real"}.json`, "utf8")) as ResultView;
  r.submittedAt = r.submittedAt ? new Date(r.submittedAt) : null;
  if (f === "xat") {
    // layout test only: pretend the last section is scored apart (XAT General Knowledge) and a skip penalty applies
    const last = r.analysis.bySection[r.analysis.bySection.length - 1];
    r.analysis.separate = [{ name: last.name, score: last.b.score, maxScore: last.b.maxScore, correct: last.b.correct, wrong: last.b.wrong, skipped: last.b.skipped } as never];
    r.analysis.freeSkips = 8; r.analysis.skipPenalty = 0.6; r.analysis.score = Math.round((r.analysis.score - last.b.score - 0.6) * 100) / 100; r.analysis.maxScore -= last.b.maxScore;
  }
  return (
    <div className="min-h-screen bg-paper">
      <MockResultViewV2 r={r} afterScore={<ReviewCallCard price="₹50" minutes={15} mockTitle={r.mock.title} open={false} />} />
    </div>
  );
}

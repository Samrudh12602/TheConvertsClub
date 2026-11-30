import type { Analysis } from "@/lib/mock-analysis";

/**
 * The numbers behind the analysis page's pictures, worked out from a finished attempt. Pure, so each can be tested.
 * Sections scored apart (XAT General Knowledge) are left out of the marks story, exactly as they are left out of the score.
 */
const round2 = (n: number) => Math.round(n * 100) / 100;

const mainResults = (a: Analysis) => {
  const apart = new Set(a.separate.map((p) => p.name));
  return a.results.filter((x) => !apart.has(x.sectionName));
};

export interface WaterfallStep { key: "wrong" | "blank" | "skip"; label: string; marks: number; detail: string }
export interface Waterfall { total: number; steps: WaterfallStep[]; score: number }

/** From the paper's full marks down to the score: what each kind of mistake took away. The steps always add up to the gap. */
export function marksWaterfall(a: Analysis): Waterfall {
  const main = mainResults(a);
  const wrongMarks = main.filter((x) => x.outcome === "wrong").reduce((n, x) => n + x.marks, 0);
  const blankMarks = main.filter((x) => x.outcome === "skipped").reduce((n, x) => n + x.marks, 0);
  const steps: WaterfallStep[] = [];
  const wrongLost = round2(wrongMarks + a.negativeLost);
  if (wrongLost > 0) steps.push({ key: "wrong", label: "Wrong answers", marks: wrongLost, detail: `${a.wrong} wrong: ${round2(wrongMarks)} marks not earned and ${round2(a.negativeLost)} taken off` });
  if (blankMarks > 0) steps.push({ key: "blank", label: "Left blank", marks: round2(blankMarks), detail: `${a.skipped} question${a.skipped === 1 ? "" : "s"} not answered` });
  if (a.skipPenalty > 0) steps.push({ key: "skip", label: "Too many blanks", marks: round2(a.skipPenalty), detail: `Blanks beyond the first ${a.freeSkips} each cost a little` });
  return { total: a.maxScore, steps, score: a.score };
}

export interface TimeBucket { key: string; label: string; hint: string; total: number; correct: number; wrong: number; skipped: number; accuracy: number | null }

/** Questions grouped by how long they took against an even pace, with how each group went. Only questions that were opened count. */
export function timeBuckets(a: Analysis, pace: number): TimeBucket[] {
  const defs = [
    { key: "fast", label: "Quick", hint: "under half the even pace", test: (t: number) => t < pace * 0.5 },
    { key: "pace", label: "On pace", hint: "about the even pace", test: (t: number) => t >= pace * 0.5 && t < pace * 1.5 },
    { key: "slow", label: "Slow", hint: "up to 3 times the pace", test: (t: number) => t >= pace * 1.5 && t < pace * 3 },
    { key: "sink", label: "Sink", hint: "over 3 times the pace", test: (t: number) => t >= pace * 3 },
  ];
  const opened = a.results.filter((x) => x.timeSec > 0 || x.visited);
  return defs.map((d) => {
    const xs = opened.filter((x) => d.test(x.timeSec));
    const correct = xs.filter((x) => x.outcome === "correct").length;
    const wrong = xs.filter((x) => x.outcome === "wrong").length;
    return { key: d.key, label: d.label, hint: d.hint, total: xs.length, correct, wrong, skipped: xs.length - correct - wrong, accuracy: correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : null };
  });
}

/** One honest sentence about where the marks went, for the top of the page. */
export function headline(a: Analysis): string {
  const w = marksWaterfall(a);
  const gap = round2(w.total - w.score);
  if (gap <= 0) return "A full-marks paper. Nothing was left on the table.";
  const wrong = w.steps.find((s) => s.key === "wrong")?.marks ?? 0;
  const blank = w.steps.find((s) => s.key === "blank")?.marks ?? 0;
  const m = (n: number) => String(round2(n));
  if (blank >= wrong && blank > 0) return `${m(gap)} marks were left behind, most of them (${m(blank)}) on ${a.skipped} question${a.skipped === 1 ? "" : "s"} you did not answer.`;
  if (wrong > 0) return `${m(gap)} marks were left behind, most of them (${m(wrong)}) to ${a.wrong} wrong answer${a.wrong === 1 ? "" : "s"}.`;
  return `${m(gap)} marks were left behind.`;
}

/** A section's headline numbers for the section ledger. */
export function sectionStats(a: Analysis, pace: number) {
  return a.bySection.map((s) => {
    const attempted = s.b.correct + s.b.wrong;
    return {
      name: s.name, score: s.b.score, max: s.b.maxScore, pct: s.b.maxScore ? Math.max(0, Math.round((s.b.score / s.b.maxScore) * 100)) : 0,
      correct: s.b.correct, wrong: s.b.wrong, skipped: s.b.skipped, total: s.b.total,
      attemptPct: s.b.total ? Math.round((attempted / s.b.total) * 100) : 0, accuracy: attempted ? Math.round((s.b.correct / attempted) * 100) : null,
      secPerQ: s.b.total ? Math.round(s.b.timeSec / s.b.total) : 0, pace: Math.round(pace),
    };
  });
}

import { describe, expect, it } from "vitest";
import { headline, marksWaterfall, sectionStats, timeBuckets } from "./mock-story";
import { readFileSync, existsSync } from "node:fs";
import type { Analysis } from "./mock-analysis";

const q = (n: number, section: string, outcome: "correct" | "wrong" | "skipped", timeSec: number, marks = 1, negative = 0.25) => ({ id: `q${n}`, number: n, sectionName: section, topic: null, marks, negative, outcome, choice: null, answerText: null, marked: false, timeSec, changes: 0, visited: true, marksEarned: outcome === "correct" ? marks : outcome === "wrong" ? -negative : 0, miss: null });
function fake(results: ReturnType<typeof q>[], extra: Partial<Analysis> = {}): Analysis {
  const correct = results.filter((x) => x.outcome === "correct").length, wrong = results.filter((x) => x.outcome === "wrong").length, skipped = results.length - correct - wrong;
  const neg = wrong * 0.25;
  const bySection = [...new Set(results.map((x) => x.sectionName))].map((name) => { const xs = results.filter((x) => x.sectionName === name); return { name, b: { total: xs.length, correct: xs.filter((x) => x.outcome === "correct").length, wrong: xs.filter((x) => x.outcome === "wrong").length, skipped: xs.filter((x) => x.outcome === "skipped").length, score: xs.reduce((n, x) => n + x.marksEarned, 0), maxScore: xs.reduce((n, x) => n + x.marks, 0), timeSec: xs.reduce((n, x) => n + x.timeSec, 0) } }; });
  return { score: correct - neg, maxScore: results.length, correct, wrong, skipped, attempted: correct + wrong, accuracy: 0, attemptRate: 0, negativeLost: neg, timeUsedSec: 0, bySection, byTopic: [], byArea: [], results, misses: {} as never, avoidableNegative: 0, skipPenalty: 0, freeSkips: null, separate: [], ...extra } as unknown as Analysis;
}

describe("marksWaterfall", () => {
  const a = fake([q(1, "A", "correct", 30), q(2, "A", "wrong", 20), q(3, "A", "wrong", 20), q(4, "B", "skipped", 0), q(5, "B", "correct", 60)]);
  const w = marksWaterfall(a);
  it("the steps add up exactly to the gap between full marks and the score", () => {
    const lost = w.steps.reduce((n, s) => n + s.marks, 0);
    expect(Math.round((w.total - lost) * 100) / 100).toBe(a.score);
  });
  it("splits wrong answers (marks not earned plus negative marking) from blanks", () => {
    expect(w.steps.find((s) => s.key === "wrong")?.marks).toBe(2.5);
    expect(w.steps.find((s) => s.key === "blank")?.marks).toBe(1);
  });
  it("leaves out steps that do not apply", () => {
    expect(marksWaterfall(fake([q(1, "A", "correct", 10), q(2, "A", "correct", 10)])).steps).toEqual([]);
  });
  it("adds a step for the too-many-blanks penalty and keeps adding up", () => {
    const b = fake([q(1, "A", "correct", 10), q(2, "A", "skipped", 0), q(3, "A", "skipped", 0)], { skipPenalty: 0.2, freeSkips: 1, score: 0.8 });
    const lost = marksWaterfall(b).steps.reduce((n, s) => n + s.marks, 0);
    expect(Math.round((3 - lost) * 100) / 100).toBe(0.8);
  });
});

describe("timeBuckets", () => {
  it("sorts questions by time against pace and reports accuracy per group", () => {
    const a = fake([q(1, "A", "correct", 10), q(2, "A", "wrong", 12), q(3, "A", "correct", 60), q(4, "A", "wrong", 200)]);
    const b = timeBuckets(a, 60);
    expect(b.map((x) => x.total)).toEqual([2, 1, 0, 1]);
    expect(b[0].accuracy).toBe(50);
    expect(b[2].accuracy).toBeNull();
  });
});

describe("headline", () => {
  it("names blanks when they cost the most, wrong answers when they do", () => {
    expect(headline(fake([q(1, "A", "correct", 1), q(2, "A", "skipped", 0), q(3, "A", "skipped", 0)]))).toContain("did not answer");
    expect(headline(fake([q(1, "A", "correct", 1), q(2, "A", "wrong", 1), q(3, "A", "wrong", 1)]))).toContain("wrong answer");
  });
  it("says so when nothing was lost", () => { expect(headline(fake([q(1, "A", "correct", 1)]))).toContain("full-marks"); });
});

describe("sectionStats", () => {
  it("gives attempt rate, accuracy and pace per section", () => {
    const s = sectionStats(fake([q(1, "A", "correct", 30), q(2, "A", "wrong", 30), q(3, "A", "skipped", 0), q(4, "A", "skipped", 0)]), 60);
    expect(s[0]).toMatchObject({ attemptPct: 50, accuracy: 50, secPerQ: 15, pace: 60 });
  });
});

const real = "/private/tmp/claude-501/-Users-samrudhdhaimodkar-convert-club/ca176b8f-9950-4ad7-8ec4-13da51133d74/scratchpad/result-real.json";
describe.runIf(existsSync(real))("on a real finished attempt", () => {
  it("the waterfall adds up to the real score", () => {
    const a = JSON.parse(readFileSync(real, "utf8")).analysis as Analysis;
    const w = marksWaterfall(a);
    expect(Math.round((w.total - w.steps.reduce((n, s) => n + s.marks, 0)) * 100) / 100).toBe(Math.round(a.score * 100) / 100);
  });
});

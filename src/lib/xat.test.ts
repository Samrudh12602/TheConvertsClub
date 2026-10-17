import { describe, expect, it } from "vitest";
import { analyse, scoringRules, XAT_FREE_SKIPS, type QInfo, type RInfo } from "./mock-analysis";
import { canSaveInParts, part2StartMs } from "./mock-sections";

/** 75 Part 1 questions (3 sections) + 20 General Knowledge, all with right answer 0. */
const paper = (): QInfo[] => Array.from({ length: 95 }, (_, i) => {
  const gk = i >= 75;
  return { id: `q${i}`, number: i + 1, sectionName: gk ? "General Knowledge" : i < 26 ? "VALR" : i < 47 ? "Decision Making" : "QA & DI", topic: null, correct: 0, marks: 1, negative: gk ? 0 : 0.25 };
});
const ans = (n: number, choice: number): RInfo => ({ questionId: `q${n - 1}`, choice, marked: false, visited: true, timeSec: 60, changes: 0 });
const rules = scoringRules("XAT", "General Knowledge");

describe("XAT scoring", () => {
  it("has rules only for XAT", () => {
    expect(scoringRules("CAT", "x")).toBeUndefined();
    expect(scoringRules("SNAP", null)).toBeUndefined();
    expect(rules).toEqual({ separateSections: ["General Knowledge"], freeSkips: 8, skipPenalty: 0.1 });
  });
  it("leaving up to 8 Part 1 questions blank costs nothing", () => {
    const rs = Array.from({ length: 75 - XAT_FREE_SKIPS }, (_, i) => ans(i + 1, 0));
    const a = analyse(paper(), rs, 10_800, rules);
    expect(a.skipPenalty).toBe(0);
    expect(a.score).toBe(67);
  });
  it("each blank beyond 8 costs 0.10, taken off the Part 1 score", () => {
    const rs = Array.from({ length: 60 }, (_, i) => ans(i + 1, 0)); // 15 blank in Part 1 -> 7 beyond the free 8
    const a = analyse(paper(), rs, 10_800, rules);
    expect(a.skipped).toBe(15);
    expect(a.skipPenalty).toBe(0.7);
    expect(a.score).toBe(59.3);
    expect(a.maxScore).toBe(75);
  });
  it("wrong answers cost 0.25 in Part 1, and General Knowledge is scored apart with no penalty and not in the score", () => {
    const rs = [...Array.from({ length: 70 }, (_, i) => ans(i + 1, i < 60 ? 0 : 1)), ...Array.from({ length: 20 }, (_, i) => ans(76 + i, i < 12 ? 0 : 3))];
    const a = analyse(paper(), rs, 10_800, rules);
    expect(a.correct).toBe(60);
    expect(a.wrong).toBe(10);
    expect(a.skipped).toBe(5);
    expect(a.score).toBe(57.5); // 60 - 10*0.25, five blanks are within the free 8
    expect(a.separate).toEqual([{ name: "General Knowledge", score: 12, maxScore: 20, correct: 12, wrong: 8, skipped: 0, total: 20 }]);
  });
  it("skipping all of General Knowledge does not count against Part 1", () => {
    const rs = Array.from({ length: 75 }, (_, i) => ans(i + 1, 0));
    const a = analyse(paper(), rs, 10_800, rules);
    expect(a.score).toBe(75);
    expect(a.separate[0].skipped).toBe(20);
  });
  it("a paper without rules is scored as before", () => {
    const a = analyse(paper(), [ans(1, 0), ans(2, 1)], 10_800);
    expect(a.skipPenalty).toBe(0);
    expect(a.separate).toEqual([]);
    expect(a.score).toBe(0.75);
  });
});

describe("two-part timing", () => {
  const t0 = 1_000_000_000;
  const min = 60_000;
  it("General Knowledge opens at the end of Part 1, or sooner when the student goes on", () => {
    expect(part2StartMs(t0, 180, 10, null)).toBe(t0 + 170 * min);
    expect(part2StartMs(t0, 180, 10, t0 + 100 * min)).toBe(t0 + 100 * min);
    expect(part2StartMs(t0, 180, 10, t0 + 175 * min)).toBe(t0 + 170 * min);
  });
  it("saves go to Part 1 until it closes and to General Knowledge only once it is open", () => {
    const save = (q: number, at: number, p2: number | null = null) => canSaveInParts(q, 4, t0, 180, 10, p2, t0 + at * min, 8_000);
    expect(save(0, 10)).toBe(true);
    expect(save(3, 10)).toBe(false); // GK locked while Part 1 runs
    expect(save(3, 169.9)).toBe(false);
    expect(save(3, 170)).toBe(true);
    expect(save(1, 170)).toBe(true); // a save in flight at the boundary
    expect(save(1, 171)).toBe(false); // Part 1 is closed for good
    expect(save(3, 60, t0 + 60 * min)).toBe(true); // went on early
    expect(save(2, 61, t0 + 60 * min)).toBe(false);
  });
});

describe("XAT topics", () => {
  it("tags a Decision Making case by section, not by stray keywords", async () => {
    const { topicFor } = await import("./mock-topics");
    expect(topicFor("Decision Making", "Ravindra manages a branch. The notified area is 200 metres away and the circle of customers is small. What should Ravindra do?")).toBe("Judgement and ethics");
    expect(topicFor("General Knowledge", "Which of the following statements about the Parliament of India is NOT true?")).toBe("General knowledge");
    expect(topicFor("Verbal Ability & Logical Reasoning", "Which of the following options consists of only grammatically CORRECT sentences?")).toBe("Error spotting");
    expect(topicFor("Quantitative Aptitude & Data Interpretation", "Two circles of radii 9 cm and 4 cm touch each other externally. What is the radius of the third circle?")).toBe("Geometry & mensuration");
  });
});

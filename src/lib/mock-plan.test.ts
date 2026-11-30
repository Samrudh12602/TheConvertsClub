import { describe, expect, it } from "vitest";
import { adviceFor, attemptOrder, topicStats, whatIf } from "./mock-plan";
import type { Analysis } from "./mock-analysis";

const q = (n: number, section: string, topic: string, outcome: "correct" | "wrong" | "skipped", miss: string | null = null, marks = 1, negative = 0.25, timeSec = 40) => ({ id: `q${n}`, number: n, sectionName: section, topic, marks, negative, outcome, timeSec, visited: true, changes: 0, marked: false, choice: null, answerText: null, marksEarned: outcome === "correct" ? marks : outcome === "wrong" ? -negative : 0, miss });
function fake(results: ReturnType<typeof q>[]): Analysis {
  const sec = (name: string) => { const xs = results.filter((x) => x.sectionName === name); return { name, b: { total: xs.length, correct: xs.filter((x) => x.outcome === "correct").length, wrong: xs.filter((x) => x.outcome === "wrong").length, skipped: xs.filter((x) => x.outcome === "skipped").length, score: xs.reduce((n, x) => n + x.marksEarned, 0), maxScore: xs.reduce((n, x) => n + x.marks, 0), timeSec: xs.reduce((n, x) => n + x.timeSec, 0) } }; };
  const bySection = [...new Set(results.map((x) => x.sectionName))].map(sec);
  return { score: results.reduce((n, x) => n + x.marksEarned, 0), maxScore: results.length, bySection, results, separate: [] } as unknown as Analysis;
}

describe("topicStats", () => {
  const a = fake([q(1, "A", "Vocab", "wrong", "rushed"), q(2, "A", "Vocab", "correct"), q(3, "A", "Grammar", "wrong", "sink"), q(4, "A", "Grammar", "wrong", "approach"), q(5, "B", "Algebra", "correct"), q(6, "B", "Algebra", "correct"), q(7, "B", "Puzzles", "skipped"), q(8, "B", "Puzzles", "skipped")]);
  const t = Object.fromEntries(topicStats(a).map((x) => [x.name, x]));
  it("calls a topic careless when its wrong answers were rushed, and a concept gap when they were not", () => {
    expect(t.Vocab.kind).toBe("careless");
    expect(t.Grammar.kind).toBe("gap");
  });
  it("calls a fully right topic strong and a mostly blank one avoided", () => {
    expect(t.Algebra.kind).toBe("strong");
    expect(t.Puzzles.kind).toBe("avoided");
  });
  it("counts the marks at stake: wrong answers include the negative marking, blanks the full marks", () => {
    expect(t.Grammar.stake).toBe(2.5);
    expect(t.Puzzles.stake).toBe(2);
  });
  it("gives advice that names the questions", () => {
    expect(adviceFor(t.Grammar)).toContain("3, 4");
    expect(adviceFor(t.Algebra)).toContain("All 2 right");
  });
});

describe("whatIf", () => {
  it("adds the careless wrong answers back and attempts blanks only where accuracy is above half", () => {
    const a = fake([q(1, "A", "x", "correct"), q(2, "A", "x", "correct"), q(3, "A", "x", "wrong", "rushed"), q(4, "A", "x", "skipped"), q(5, "B", "y", "wrong", "sink"), q(6, "B", "y", "skipped")]);
    const w = whatIf(a);
    expect(w.careless).toMatchObject({ count: 1, marks: 1.25 });
    expect(w.blanks.count).toBe(1); // section A is 2 of 3 right; section B is 0 of 1, so its blank is not counted
    expect(w.projected).toBeGreaterThan(w.current);
    expect(w.projected).toBeLessThanOrEqual(w.max);
  });
});

describe("attemptOrder", () => {
  it("puts the strongest section first and the weakest last", () => {
    const a = fake([q(1, "A", "x", "wrong"), q(2, "A", "x", "wrong"), q(3, "B", "y", "correct"), q(4, "B", "y", "correct"), q(5, "C", "z", "correct"), q(6, "C", "z", "wrong")]);
    expect(attemptOrder(a).map((s) => s.name)).toEqual(["B", "C", "A"]);
  });
});

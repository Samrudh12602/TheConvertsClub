import { describe, expect, it } from "vitest";
import { analyse, normaliseTita, outcomeOf, titaCorrect, type QInfo, type RInfo } from "./mock-analysis";

const mcq = (n: number, correct: number, section = "VARC"): QInfo => ({ id: `q${n}`, number: n, sectionName: section, topic: null, correct, marks: 3, negative: 1, kind: "MCQ" });
const tita = (n: number, key: string, section = "QA"): QInfo => ({ id: `q${n}`, number: n, sectionName: section, topic: null, correct: 0, marks: 3, negative: 0, kind: "TITA", correctText: key });
const r = (n: number, extra: Partial<RInfo>): RInfo => ({ questionId: `q${n}`, choice: null, marked: false, visited: true, timeSec: 60, changes: 0, ...extra });

describe("typed (TITA) answers", () => {
  it("match however they are typed", () => {
    for (const typed of ["36", " 36 ", "36.0", "+36", "036"]) expect(titaCorrect(typed, "36")).toBe(true);
    expect(titaCorrect("2,413", "2413")).toBe(true);
    expect(titaCorrect("−4", "-4")).toBe(true);
    expect(titaCorrect("2.50", "2.5")).toBe(true);
  });
  it("don't match a different answer, or an empty one", () => {
    expect(titaCorrect("37", "36")).toBe(false);
    expect(titaCorrect("", "36")).toBe(false);
    expect(titaCorrect(null, "36")).toBe(false);
    expect(titaCorrect("2143", "2134")).toBe(false);
  });
  it("keeps a sequence as a sequence", () => expect(normaliseTita("2413")).toBe("2413"));
  it("scores like the real CAT: MCQ +3 / −1, TITA +3 / 0", () => {
    const qs = [mcq(1, 2), mcq(2, 0), mcq(3, 1), tita(4, "36"), tita(5, "7"), tita(6, "9")];
    const rs = [r(1, { choice: 2 }), r(2, { choice: 3 }), r(3, {}), r(4, { answerText: "36" }), r(5, { answerText: "8" }), r(6, {})];
    const a = analyse(qs, rs, 7200);
    expect(a.correct).toBe(2); // Q1 and Q4
    expect(a.wrong).toBe(2); // Q2 (MCQ) and Q5 (TITA)
    expect(a.skipped).toBe(2);
    expect(a.score).toBe(3 + -1 + 0 + 3 + 0 + 0); // 5
    expect(a.maxScore).toBe(18);
    expect(a.negativeLost).toBe(1); // only the wrong MCQ costs anything
  });
  it("treats a blank TITA as skipped and a typed one as attempted", () => {
    expect(outcomeOf(tita(1, "5"), r(1, { answerText: "  " }))).toBe("skipped");
    expect(outcomeOf(tita(1, "5"), r(1, { answerText: "5" }))).toBe("correct");
    expect(outcomeOf(tita(1, "5"), undefined)).toBe("skipped");
  });
});

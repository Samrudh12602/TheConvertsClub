import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseMockDocx } from "./mock-docx";

const FILE = "/Users/samrudhdhaimodkar/Downloads/CAT_2026_Mock_1.docx";

// Runs against the real CAT paper when it is on this machine; skipped elsewhere (CI has no copy).
describe.skipIf(!existsSync(FILE))("CAT mock 1 (the real paper)", () => {
  // A skipped suite still runs this body, so only read the paper when it is there.
  const p = existsSync(FILE) ? parseMockDocx(new Uint8Array(readFileSync(FILE)), { exam: "CAT" }) : (undefined as unknown as ReturnType<typeof parseMockDocx>);
  it("reads 68 questions in three sections of 24, 22 and 22, with no problems", () => {
    expect(p.problems).toEqual([]);
    expect(p.total).toBe(68);
    expect(p.sections.map((s) => s.questions.length)).toEqual([24, 22, 22]);
  });
  it("tells MCQ from TITA: 45 and 23, with 4, 10 and 9 TITA per section", () => {
    const all = p.sections.flatMap((s) => s.questions);
    expect(all.filter((q) => q.kind === "MCQ")).toHaveLength(45);
    expect(all.filter((q) => q.kind === "TITA")).toHaveLength(23);
    expect(p.sections.map((s) => s.questions.filter((q) => q.kind === "TITA").length)).toEqual([4, 10, 9]);
  });
  it("keeps the typed answers and gives them no options", () => {
    const q5 = p.sections[0].questions.find((q) => q.number === 5)!;
    expect(q5).toMatchObject({ kind: "TITA", correctText: "2134", options: [] });
    expect(q5.stem).not.toMatch(/Answer:\s*_/);
    const q35 = p.sections[1].questions.find((q) => q.number === 35)!;
    expect(q35.correctText).toBe("7");
  });
  it("keeps the four-option questions as before", () => {
    const q1 = p.sections[0].questions[0];
    expect(q1).toMatchObject({ kind: "MCQ", correct: 2 });
    expect(q1.options).toHaveLength(4);
    expect(q1.explanation).toContain("Trap (b)");
  });
  it("finds the pictures of the data sets", () => {
    expect((p.images ?? []).length).toBeGreaterThanOrEqual(8);
  });
});

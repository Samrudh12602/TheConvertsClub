import { readFileSync, existsSync } from "node:fs";
import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { parseMockDocx } from "./mock-docx";

const FILE = "/Users/samrudhdhaimodkar/Downloads/XAT_2027_Mock_1.docx";
const p1 = (t: string) => `<w:p><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const docx = (lines: string[]) => zipSync({ "word/document.xml": strToU8(`<?xml version="1.0"?><w:document xmlns:w="x"><w:body>${lines.map(p1).join("")}</w:body></w:document>`) });

describe("XAT paper format", () => {
  it("reads five options, a set written as “Directions for Q1–Q2:”, and a key letter (e)", () => {
    const body = ["Section 1: Decision Making", "Directions for Q1–Q2: Read the case and answer the TWO questions that follow.", "A short case.",
      "Q1.  What first?", "(a)  One", "(b)  Two", "(c)  Three", "(d)  Four", "(e)  Five",
      "Q2.  What next?", "(a)  One", "(b)  Two", "(c)  Three", "(d)  Four", "(e)  Five",
      "Answer Key", "Detailed Solutions", "Q1.  [Easy]  Answer: (e)  Five", "Because five.", "Q2.  [Easy]  Answer: (a)  One", "Because one."];
    const p = parseMockDocx(docx(body), { exam: "XAT" });
    const qs = p.sections[0].questions;
    expect(qs).toHaveLength(2);
    expect(qs[0].options).toHaveLength(5);
    expect(qs[0].context?.lines[0]).toMatch(/^Directions for Q1/);
    expect(qs[1].context).not.toBeNull();
    expect(p.problems.join(" ")).not.toMatch(/options/);
  });
  it("still refuses a four-option question in an XAT paper, and a five-option one in a SNAP paper", () => {
    const four = ["Section 1: X", "Q1.  Q?", "(a)  1", "(b)  2", "(c)  3", "(d)  4", "Answer Key", "Detailed Solutions", "Q1.  [Easy]  Answer: (a)  1", "ok"];
    expect(parseMockDocx(docx(four), { exam: "XAT" }).problems.join(" ")).toMatch(/4 options \(needs exactly 5/);
    const five = ["Section 1: X", "Q1.  Q?", "(a)  1", "(b)  2", "(c)  3", "(d)  4", "(e)  5", "Answer Key", "Detailed Solutions", "Q1.  [Easy]  Answer: (a)  1", "ok"];
    expect(parseMockDocx(docx(five), { exam: "SNAP" }).problems.join(" ")).toMatch(/5 options \(needs exactly 4/);
  });
});

// Runs against the real XAT paper when it is on this machine; skipped elsewhere (CI has no copy).
describe.skipIf(!existsSync(FILE))("XAT mock 1 (the real paper)", () => {
  // A skipped suite still runs this body, so only read the paper when it is there.
  const p = existsSync(FILE) ? parseMockDocx(new Uint8Array(readFileSync(FILE)), { exam: "XAT" }) : (undefined as unknown as ReturnType<typeof parseMockDocx>);
  it("reads 95 questions in sections of 26, 21, 28 and 20 with no problems or warnings", () => {
    expect(p.problems).toEqual([]);
    expect(p.warnings).toEqual([]);
    expect(p.total).toBe(95);
    expect(p.sections.map((s) => s.questions.length)).toEqual([26, 21, 28, 20]);
  });
  it("gives every question five options and a key", () => {
    for (const q of p.sections.flatMap((s) => s.questions)) { expect(q.options).toHaveLength(5); expect(q.correct).toBeGreaterThanOrEqual(0); expect(q.correct).toBeLessThan(5); expect(q.explanation).toBeTruthy(); }
  });
  it("shares each Decision Making case with all three of its questions", () => {
    const dm = p.sections[1].questions;
    expect(dm.every((q) => q.context && q.context.lines.length > 0)).toBe(true);
    expect(dm.find((q) => q.number === 27)!.context!.lines.join(" ")).toMatch(/Ankita Rao/);
    expect(dm.find((q) => q.number === 29)!.context!.lines.join(" ")).toMatch(/Ankita Rao/);
    expect(dm.find((q) => q.number === 30)!.context!.lines.join(" ")).toMatch(/Ravindra Patil/);
  });
  it("keeps the four pictures", () => expect(p.images).toHaveLength(4));
});

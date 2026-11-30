import { describe, expect, it } from "vitest";
import { sampleResult } from "./mock-sample";
import { marksWaterfall } from "./mock-story";

describe("sampleResult", () => {
  const r = sampleResult();
  it("is a full 60-question paper with all four sections", () => {
    expect(r.analysis.results).toHaveLength(60);
    expect(r.analysis.bySection).toHaveLength(4);
  });
  it("has a mix of right, wrong and blank answers, so every chart has something to show", () => {
    expect(r.analysis.correct).toBeGreaterThan(10);
    expect(r.analysis.wrong).toBeGreaterThan(3);
    expect(r.analysis.skipped).toBeGreaterThan(2);
  });
  it("is the same every time", () => { expect(sampleResult().analysis.score).toBe(r.analysis.score); });
  it("its waterfall adds up to its score", () => {
    const w = marksWaterfall(r.analysis);
    expect(Math.round((w.total - w.steps.reduce((n, s) => n + s.marks, 0)) * 100) / 100).toBe(Math.round(r.analysis.score * 100) / 100);
  });
});

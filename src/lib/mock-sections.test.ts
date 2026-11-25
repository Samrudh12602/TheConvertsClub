import { describe, expect, it } from "vitest";
import { canSaveInSection, currentSectionIndex, sectionEndMs, sectionBoundaries } from "./mock-sections";

const T0 = Date.UTC(2026, 9, 16, 5, 0, 0);
const MIN = 60_000;

describe("sectional timing", () => {
  it("opens section 1, then 2 at 40 minutes, then 3 at 80 minutes", () => {
    expect(currentSectionIndex(T0, 40, 3, T0)).toBe(0);
    expect(currentSectionIndex(T0, 40, 3, T0 + 39 * MIN + 59_000)).toBe(0);
    expect(currentSectionIndex(T0, 40, 3, T0 + 40 * MIN)).toBe(1);
    expect(currentSectionIndex(T0, 40, 3, T0 + 79 * MIN)).toBe(1);
    expect(currentSectionIndex(T0, 40, 3, T0 + 80 * MIN)).toBe(2);
  });
  it("keeps the last section open until the paper ends, and never goes negative", () => {
    expect(currentSectionIndex(T0, 40, 3, T0 + 500 * MIN)).toBe(2);
    expect(currentSectionIndex(T0, 40, 3, T0 - 5 * MIN)).toBe(0);
  });
  it("works out when each section closes", () => {
    expect(sectionEndMs(T0, 40, 0)).toBe(T0 + 40 * MIN);
    expect(sectionEndMs(T0, 40, 2)).toBe(T0 + 120 * MIN);
  });
  it("lets you save in the open section only", () => {
    const at = T0 + 10 * MIN;
    expect(canSaveInSection(0, T0, 40, 3, at, 8000)).toBe(true);
    expect(canSaveInSection(1, T0, 40, 3, at, 8000)).toBe(false); // can't jump ahead
  });
  it("gives a save already in flight a few seconds of grace after a section closes, then closes it for good", () => {
    expect(canSaveInSection(0, T0, 40, 3, T0 + 40 * MIN + 5_000, 8000)).toBe(true);
    expect(canSaveInSection(0, T0, 40, 3, T0 + 40 * MIN + 9_000, 8000)).toBe(false);
    expect(canSaveInSection(0, T0, 40, 3, T0 + 85 * MIN, 8000)).toBe(false); // two sections ago
  });
});

describe("sections submitted early", () => {
  const MIN = 40, N = 3, START = 1_000_000;
  const m = (min: number) => min * 60_000;
  it("without cuts the sections run back to back", () => {
    expect(sectionBoundaries(START, MIN, N)).toEqual([START + m(40), START + m(80), START + m(120)]);
  });
  it("a cut closes that section now and gives the next its full time", () => {
    const cut = START + m(25);
    expect(sectionBoundaries(START, MIN, N, [cut])).toEqual([cut, cut + m(40), cut + m(80)]);
    expect(currentSectionIndex(START, MIN, N, cut - 1, [cut])).toBe(0);
    expect(currentSectionIndex(START, MIN, N, cut, [cut])).toBe(1);
    expect(currentSectionIndex(START, MIN, N, cut + m(39), [cut])).toBe(1);
    expect(currentSectionIndex(START, MIN, N, cut + m(40), [cut])).toBe(2);
  });
  it("two cuts shorten the paper twice", () => {
    const c1 = START + m(10), c2 = c1 + m(15);
    const b = sectionBoundaries(START, MIN, N, [c1, c2]);
    expect(b).toEqual([c1, c2, c2 + m(40)]);
  });
  it("a cut after the section already ran out is ignored (never extends a section)", () => {
    expect(sectionBoundaries(START, MIN, N, [START + m(99)])[0]).toBe(START + m(40));
  });
  it("only the open section can be saved after a cut, plus a short grace for the one just closed", () => {
    const cut = START + m(25);
    expect(canSaveInSection(0, START, MIN, N, cut + 2_000, 5_000, [cut])).toBe(true);
    expect(canSaveInSection(0, START, MIN, N, cut + 6_000, 5_000, [cut])).toBe(false);
    expect(canSaveInSection(1, START, MIN, N, cut + 6_000, 5_000, [cut])).toBe(true);
    expect(canSaveInSection(2, START, MIN, N, cut + 6_000, 5_000, [cut])).toBe(false);
  });
  it("the paper's own end moves earlier by the time saved", () => {
    const cut = START + m(25);
    expect(sectionEndMs(START, MIN, N - 1, [cut])).toBe(START + m(25) + m(80));
  });
});

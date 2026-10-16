import { describe, expect, it } from "vitest";
import { canSaveInSection, currentSectionIndex, sectionEndMs } from "./mock-sections";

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

import { describe, expect, it } from "vitest";
import { toGoodFor, toHighlights, toSchools } from "@/lib/mentor-card";

describe("toHighlights", () => {
  it("drops blank lines and keeps at most three", () => {
    expect(toHighlights([" BE, Goa ", "", undefined, "Topper", "Two", "Four"])).toEqual(["BE, Goa", "Topper", "Two"]);
  });
});

describe("toGoodFor", () => {
  it("keeps listed tags once, four at most", () => {
    expect(toGoodFor(["Freshers", "Freshers", "Anything", 3, "Engineers", "Academics", "GD practice", "Career switch"])).toEqual(["Freshers", "Engineers", "Academics", "GD practice"]);
  });
});

describe("toSchools", () => {
  it("splits on commas and lines, and drops sentences", () => {
    expect(toSchools("IIM C, XLRI\nSIBM Pune; , I converted quite a few of them over the two seasons I sat")).toEqual(["IIM C", "XLRI", "SIBM Pune"]);
  });
});

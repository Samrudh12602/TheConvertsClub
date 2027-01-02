import { describe, expect, it } from "vitest";
import { toHighlights } from "@/lib/mentor-card";

describe("toHighlights", () => {
  it("drops blank lines and keeps at most three", () => {
    expect(toHighlights([" BE, Goa ", "", undefined, "Topper", "Two", "Four"])).toEqual(["BE, Goa", "Topper", "Two"]);
  });
});

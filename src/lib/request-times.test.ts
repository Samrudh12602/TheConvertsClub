import { describe, expect, it } from "vitest";
import { hourLabel, requestInstant, secondChoice, secondNote, timesProblem } from "./request-times";

const now = new Date("2026-12-28T08:00:00Z"); // 1:30 pm IST
const at = (date: string, hour: number) => requestInstant(date, hour);

describe("requested times", () => {
  it("accepts two different whole hours between 10 am and midnight", () => {
    expect(timesProblem(at("2027-01-03", 10), at("2027-01-03", 23), now, 2)).toBeNull();
    expect(timesProblem(at("2026-12-28", 16), at("2027-01-31", 23), now, 2)).toBeNull();
  });
  it("refuses times too soon, too far, the same twice, off the hour or missing", () => {
    expect(timesProblem(at("2026-12-28", 14), at("2027-01-03", 11), now, 2)).toMatch(/at least 2 hours/);
    expect(timesProblem(at("2027-03-01", 11), at("2027-01-03", 11), now, 2)).toMatch(/within 45 days/);
    expect(timesProblem(at("2027-01-03", 11), at("2027-01-03", 11), now, 2)).toMatch(/different/);
    expect(timesProblem(new Date(at("2027-01-03", 11).getTime() + 600_000), at("2027-01-04", 11), now, 2)).toMatch(/on the hour/);
    expect(timesProblem(new Date("x"), at("2027-01-04", 11), now, 2)).toMatch(/date and an hour/);
  });
  it("refuses the night hours", () => {
    for (const h of [0, 4, 9]) expect(timesProblem(at("2027-01-03", h), at("2027-01-04", 12), now, 2)).toMatch(/10 am and midnight/);
  });
  it("keeps the second choice in the notes and reads it back", () => {
    const d = at("2027-01-05", 19);
    expect(secondChoice(secondNote(d))?.getTime()).toBe(d.getTime());
    expect(secondChoice("something else")).toBeNull();
    expect(secondChoice(null)).toBeNull();
  });
  it("labels hours for people", () => {
    expect([hourLabel(0), hourLabel(12), hourLabel(19)]).toEqual(["12:00 am", "12:00 pm", "7:00 pm"]);
  });
});

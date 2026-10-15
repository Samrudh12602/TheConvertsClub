import { describe, expect, it } from "vitest";
import { addDays, defaultDates, firstBookableDate, isValidSlot, istDate, istInstant, slotFull, slotLabel, slotsOn, withinWindow } from "./guidance-slots";

// 15 Oct 2026, 21:30 IST = 16:00 UTC
const now = new Date("2026-10-15T16:00:00Z");

describe("guidance slots", () => {
  it("works out the IST date, also across midnight", () => {
    expect(istDate(new Date("2026-10-15T18:29:00Z"))).toBe("2026-10-15");
    expect(istDate(new Date("2026-10-15T18:30:00Z"))).toBe("2026-10-16");
  });
  it("offers seven windows a day from 10 am to midnight", () => {
    const s = slotsOn("2026-10-16");
    expect(s).toHaveLength(7);
    expect(slotLabel(s[0])).toBe("10 am – 12 pm");
    expect(slotLabel(s[1])).toBe("12 pm – 2 pm");
    expect(slotLabel(s[6])).toBe("10 pm – 12 am");
    expect(s[0].toISOString()).toBe("2026-10-16T04:30:00.000Z");
  });
  it("opens on tomorrow and covers three days", () => {
    expect(firstBookableDate(now)).toBe("2026-10-16");
    expect(defaultDates(now)).toEqual(["2026-10-16", "2026-10-17", "2026-10-18"]);
  });
  it("accepts a window start on a bookable day and nothing else", () => {
    expect(isValidSlot(istInstant("2026-10-17", 14), now)).toBe(true);
    expect(isValidSlot(istInstant("2026-10-15", 22), now)).toBe(false); // today
    expect(isValidSlot(istInstant("2026-10-17", 15), now)).toBe(false); // not a window start
    expect(isValidSlot(istInstant("2026-10-17", 9), now)).toBe(false); // before 10
    expect(isValidSlot(istInstant("2027-02-01", 10), now)).toBe(false); // too far ahead
    expect(isValidSlot(new Date("nope"), now)).toBe(false);
  });
  it("checks that an exact time sits inside a window", () => {
    const w = istInstant("2026-10-17", 14);
    expect(withinWindow(istInstant("2026-10-17", 15, 30), w)).toBe(true);
    expect(withinWindow(istInstant("2026-10-17", 16), w)).toBe(false);
  });
  it("adds days across a month end", () => expect(addDays("2026-10-31", 1)).toBe("2026-11-01"));
  it("labels a window with its day", () => expect(slotFull(istInstant("2026-10-16", 14))).toMatch(/Fri, 16 Oct, 2 pm – 4 pm|Fri 16 Oct, 2 pm – 4 pm/));
});

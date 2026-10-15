import { describe, expect, it } from "vitest";
import { buildInvite } from "./ics";

const base = { uid: "guidance-o1", title: "Guidance call: Asha", startsAt: new Date("2026-10-17T10:30:00Z"), endsAt: new Date("2026-10-17T11:00:00Z"), organizer: "support@theconvertsclub.in", attendee: "owner@example.com", url: "https://us06web.zoom.us/j/1?pwd=x" };

describe("calendar invitation", () => {
  it("is a real invitation to the attendee, so Gmail adds it", () => {
    const ics = buildInvite(base, new Date("2026-10-15T12:00:00Z"));
    expect(ics).toContain("METHOD:REQUEST");
    expect(ics).toContain("ORGANIZER;CN=The Converts Club:mailto:support@theconvertsclub.in");
    expect(ics).toContain("mailto:owner@example.com");
    expect(ics).toContain("UID:guidance-o1@convertclub");
    expect(ics).toContain("DTSTART:20261017T103000Z");
    expect(ics).toContain("DTEND:20261017T110000Z");
    expect(ics).toContain("LOCATION:https://us06web.zoom.us/j/1?pwd=x");
    expect(ics.split("\r\n").every((l) => Buffer.byteLength(l) <= 75)).toBe(true);
  });
  it("raises the sequence so a later invite updates the same event", () => {
    const a = buildInvite(base, new Date("2026-10-15T12:00:00Z"));
    const b = buildInvite(base, new Date("2026-10-15T12:05:00Z"));
    const seq = (s: string) => Number(/SEQUENCE:(\d+)/.exec(s)![1]);
    expect(seq(b)).toBeGreaterThan(seq(a));
  });
  it("can mark an event tentative or cancelled", () => {
    expect(buildInvite({ ...base, status: "TENTATIVE" })).toContain("STATUS:TENTATIVE");
    expect(buildInvite({ ...base, status: "CANCELLED" })).toContain("STATUS:CANCELLED");
  });
});

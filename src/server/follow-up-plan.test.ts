import { describe, expect, it } from "vitest";
import { DAY_MS, HOUR_MS, planFollowUp, runAfter } from "./follow-up-plan";

const now = new Date("2026-12-01T08:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms);
const base = { createdAt: ago(HOUR_MS), bought: false, attempts: [], sent: {} };

describe("planFollowUp", () => {
  it("a brand-new sign-up gets the first email 3 hours after signing up", () => {
    const p = planFollowUp(base, now);
    expect(p.state).toBe("not_started");
    expect(p.next?.template).toBe("free_mock_start");
    expect(p.next?.due.getTime()).toBe(base.createdAt.getTime() + 3 * HOUR_MS);
  });
  it("then a last reminder 44 hours after the first, then nothing", () => {
    const sent = { free_mock_start: ago(10 * HOUR_MS) };
    expect(planFollowUp({ ...base, createdAt: ago(DAY_MS), sent }, now).next).toMatchObject({ template: "free_mock_start_2" });
    expect(planFollowUp({ ...base, createdAt: ago(3 * DAY_MS), sent: { ...sent, free_mock_start_2: ago(HOUR_MS) } }, now).next).toBeNull();
  });
  it("does not start a sequence for someone who signed up long ago and was never emailed", () => {
    expect(planFollowUp({ ...base, createdAt: ago(9 * DAY_MS) }, now).next).toBeNull();
  });
  it("a finished free mock leads to the pack offer, then one more note", () => {
    const attempts = [{ status: "SUBMITTED", endsAt: ago(DAY_MS), submittedAt: ago(5 * HOUR_MS) }];
    expect(planFollowUp({ ...base, createdAt: ago(2 * DAY_MS), attempts }, now).next).toMatchObject({ template: "free_mock_pack" });
    const p2 = planFollowUp({ ...base, createdAt: ago(2 * DAY_MS), attempts, sent: { free_mock_pack: ago(HOUR_MS) } }, now);
    expect(p2.next?.template).toBe("free_mock_pack_2");
    expect(p2.next?.due.getTime()).toBe(ago(HOUR_MS).getTime() + 84 * HOUR_MS);
  });
  it("an unfinished mock gets a reminder 2 hours after its time ran out", () => {
    const attempts = [{ status: "IN_PROGRESS", endsAt: ago(HOUR_MS), submittedAt: null }];
    const p = planFollowUp({ ...base, attempts }, now);
    expect(p.state).toBe("in_progress");
    expect(p.next?.template).toBe("free_mock_unfinished");
  });
  it("someone who bought gets nothing, whatever else is true", () => {
    expect(planFollowUp({ ...base, bought: true }, now)).toMatchObject({ state: "bought", next: null });
  });
});

describe("runAfter", () => {
  it("is the next 10:00 IST (04:30 UTC) run at or after the due time", () => {
    expect(runAfter(new Date("2026-12-01T03:00:00Z"), new Date("2026-12-01T02:00:00Z")).toISOString()).toBe("2026-12-01T04:30:00.000Z");
    expect(runAfter(new Date("2026-12-01T05:00:00Z"), new Date("2026-12-01T02:00:00Z")).toISOString()).toBe("2026-12-02T04:30:00.000Z");
  });
  it("is never in the past", () => {
    expect(runAfter(new Date("2026-11-01T00:00:00Z"), new Date("2026-12-01T05:00:00Z")).toISOString()).toBe("2026-12-02T04:30:00.000Z");
  });
});

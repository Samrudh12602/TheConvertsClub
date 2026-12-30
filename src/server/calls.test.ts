import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn(async () => ({})) },
  accrual: vi.fn(async () => ({})),
  consume: vi.fn(async () => {}), release: vi.fn(async () => {}),
  notify: vi.fn(async () => {}), alert: vi.fn(async () => {}),
}));
vi.mock("@/lib/db", () => {
  const tx = { session: m.session, payoutAccrual: { create: m.accrual } };
  return { db: { ...tx, payRate: { findMany: async () => [{ tier: "SENIOR", service: "GUIDANCE", amountPaise: 25000 }] }, $transaction: (f: (t: typeof tx) => unknown) => f(tx) } };
});
vi.mock("@/lib/settings-db", () => ({ getSettings: async () => ({ adminAccrues: false }) }));
vi.mock("@/server/credits", () => ({ consumeCredit: m.consume, releaseCredit: m.release, lockUser: async () => {}, sessionCreditKind: () => "STRATEGY" }));
vi.mock("@/server/feedback", () => ({ FeedbackError: class extends Error {}, checkRecordingUrl: (u?: string) => u ?? null }));
vi.mock("@/server/notify", () => ({ notify: m.notify }));
vi.mock("@/server/owner-alerts", () => ({ alertOwner: m.alert }));

import { markCallDone, markCallNotDone } from "./calls";

const call = (over: Record<string, unknown> = {}) => ({
  id: "s1", type: "STRATEGY_CALL", focus: null, status: "CONFIRMED", studentId: "u1", mentorId: "me", startsAt: new Date("2026-12-29T10:30:00Z"),
  student: { name: "Asha", email: "a@example.com", isDemo: false }, mentor: { tier: "SENIOR", isAdminMentor: true, user: { name: "Owner" } }, ...over,
});

describe("calls are done or not done", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("done uses the credit, with no feedback, pay or email for the owner's own call", async () => {
    m.session.findUnique.mockResolvedValue(call());
    await markCallDone("s1", { mentorId: "me" });
    expect(m.consume).toHaveBeenCalledTimes(1);
    expect(m.accrual).not.toHaveBeenCalled();
    expect(m.alert).not.toHaveBeenCalled();
  });

  it("not done gives the credit back", async () => {
    m.session.findUnique.mockResolvedValue(call());
    await markCallNotDone("s1", { isAdmin: true }, new Date("2026-12-30T00:00:00Z"));
    expect(m.release).toHaveBeenCalledTimes(1);
    expect(m.consume).not.toHaveBeenCalled();
    expect(m.session.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: "CANCELLED" }) }));
  });

  it("a paid mentor needs the recording, then is paid once", async () => {
    m.session.findUnique.mockResolvedValue(call({ type: "GUIDANCE", mentorId: "p", mentor: { tier: "SENIOR", isAdminMentor: false, user: { name: "P" } } }));
    await expect(markCallDone("s1", { mentorId: "p" })).rejects.toThrow(/recording/);
    await markCallDone("s1", { mentorId: "p" }, "https://example.com/rec");
    expect(m.accrual).toHaveBeenCalledTimes(1);
    expect(m.alert).toHaveBeenCalledTimes(1);
  });

  it("refuses an interview, someone else's call, and not-done before the start", async () => {
    m.session.findUnique.mockResolvedValue(call({ type: "MOCK_PI" }));
    await expect(markCallDone("s1", { mentorId: "me" })).rejects.toThrow(/feedback/);
    m.session.findUnique.mockResolvedValue(call());
    await expect(markCallDone("s1", { mentorId: "other" })).rejects.toThrow(/Not your/);
    await expect(markCallNotDone("s1", { mentorId: "me" }, new Date("2026-12-29T09:00:00Z"))).rejects.toThrow(/hasn't started/);
    expect(m.consume).not.toHaveBeenCalled();
  });
});

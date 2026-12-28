import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestInstant } from "@/lib/request-times";

const m = vi.hoisted(() => ({
  create: vi.fn(), count: vi.fn(), find: vi.fn(), reserve: vi.fn(), balances: vi.fn(), email: vi.fn(), alert: vi.fn(),
}));
const tx = { session: { count: m.count, create: m.create } };
vi.mock("@/lib/db", () => ({ db: { $transaction: (fn: (t: unknown) => unknown) => fn(tx), session: { findUnique: m.find }, user: { findMany: async () => [] } } }));
vi.mock("@/lib/settings-db", () => ({ getSettings: async () => ({ minLeadHours: 2, cancelNoticeHours: 12, maxReschedules: 2 }) }));
vi.mock("@/server/credits", () => ({ getBalances: m.balances, lockUser: async () => {}, reserveCredit: m.reserve, sessionCreditKind: () => "STRATEGY" }));
vi.mock("@/server/email", () => ({ sendEmail: m.email }));
vi.mock("@/server/notify", () => ({ notify: async () => {} }));
vi.mock("@/server/owner-alerts", () => ({ alertOwner: m.alert, addToOwnerCalendar: async () => {}, who: () => "A student" }));
vi.mock("@/server/booking", () => ({ BookingError: class extends Error {}, cancelSession: vi.fn() }));
vi.mock("@/server/admin", () => ({ AdminError: class extends Error {}, assignSession: vi.fn() }));
vi.mock("@/server/meeting", () => ({ ensureMeetingUrl: async () => "" }));
vi.mock("@/server/audit", () => ({ audit: async () => {} }));

const { requestSession } = await import("./requests");

const day = (n: number, hour: number) => requestInstant(new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10), hour).toISOString();

describe("requestSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.count.mockResolvedValue(0);
    m.balances.mockResolvedValue({ STRATEGY: { available: 1 } });
    m.create.mockResolvedValue({ id: "s1" });
    m.find.mockResolvedValue({ id: "s1", type: "STRATEGY_CALL", focus: null, startsAt: new Date(day(3, 19)), notes: `ALT:${day(4, 11)}`, student: { id: "u1", name: "Asha", email: "a@example.com", isDemo: false } });
  });
  it("books a waiting session at the first choice, holds one credit and mails both sides", async () => {
    await requestSession("u1", "STRATEGY_CALL", null, day(3, 19), day(4, 11));
    expect(m.create.mock.calls[0][0].data).toMatchObject({ status: "REQUESTED", studentId: "u1", notes: `ALT:${day(4, 11)}` });
    expect(m.create.mock.calls[0][0].data.mentorId).toBeUndefined();
    expect(m.reserve).toHaveBeenCalledTimes(1);
    expect(m.email.mock.calls[0][0].template).toBe("booking_requested");
    expect(m.alert.mock.calls[0][0].href).toBe("/admin/scheduler");
  });
  it("refuses without a credit, and books nothing", async () => {
    m.balances.mockResolvedValue({ STRATEGY: { available: 0 } });
    await expect(requestSession("u1", "STRATEGY_CALL", null, day(3, 19), day(4, 11))).rejects.toThrow(/no credit/);
    expect(m.create).not.toHaveBeenCalled();
  });
});

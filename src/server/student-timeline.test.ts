import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/server/student-detail", () => ({ loadStudentMocks: vi.fn() }));

import { buildTimeline, type TimelineInput } from "./student-timeline";

const d = (s: string) => new Date(`2026-11-${s}:00Z`);
const base: TimelineInput = {
  user: { createdAt: d("29T10:00"), emailVerified: d("29T10:05"), welcomedAt: d("29T10:06"), onboardedAt: null },
  signup: { via: "start", exam: "SNAP", campaign: "snapxat-free-mock" },
  audits: [{ action: "auth.first_password_set", createdAt: d("29T10:07") }, { action: "message.send", createdAt: d("29T10:08") }],
  mocks: [
    { title: "SNAP Test Mock", state: "finished", startedAt: d("29T11:00").toISOString(), submittedAt: d("29T12:00").toISOString(), score: 31, maxScore: 60, pct: 52 },
    { title: "SNAP Mock 1", state: "not-started" },
  ],
  orders: [{ product: "SNAP Mocks", amountPaise: 99900, status: "PAID", createdAt: d("30T09:00"), paidAt: d("30T09:02") }, { product: "XAT Mocks", amountPaise: 149900, status: "CREATED", createdAt: d("30T09:30"), paidAt: null }],
  guidance: [], sessions: [], credits: [{ kind: "SNAP_MOCK", type: "GRANT", delta: 10, reason: "Purchase", createdAt: d("30T09:02") }, { kind: "SNAP_MOCK", type: "USE", delta: -1, reason: null, createdAt: d("30T10:00") }],
  emails: [{ subject: "Your login link", status: "SENT", createdAt: d("29T10:00") }, { subject: "Pack offer", status: "FAILED", createdAt: d("30T05:00") }],
  messages: [{ body: "Hi, which pack?", createdAt: d("29T13:00"), fromStudent: true }],
};

describe("buildTimeline", () => {
  const t = buildTimeline(base);
  it("is newest first", () => { for (let i = 1; i < t.length; i++) expect(t[i - 1].at.getTime()).toBeGreaterThanOrEqual(t[i].at.getTime()); });
  it("records when they signed up, with the ad and exam", () => {
    const e = t.find((x) => x.title === "Signed up");
    expect(e?.detail).toContain("snapxat-free-mock");
    expect(e?.detail).toContain("SNAP");
  });
  it("shows mock start, finish with score, and skips mocks never opened", () => {
    expect(t.some((x) => x.title === "Started SNAP Test Mock")).toBe(true);
    expect(t.find((x) => x.title === "Finished SNAP Test Mock")?.detail).toBe("31 / 60 (52%)");
    expect(t.some((x) => x.title.includes("SNAP Mock 1"))).toBe(false);
  });
  it("tells a paid order from an abandoned checkout", () => {
    expect(t.find((x) => x.title === "Bought SNAP Mocks")?.tone).toBe("green");
    expect(t.find((x) => x.title.startsWith("Opened checkout"))?.detail).toContain("not paid");
  });
  it("lists credit grants but not routine use, and the password step but not unrelated audit rows", () => {
    expect(t.some((x) => x.title.startsWith("Got 10"))).toBe(true);
    expect(t.some((x) => x.title.startsWith("Lost"))).toBe(false);
    expect(t.some((x) => x.title === "Chose a password")).toBe(true);
    expect(t.filter((x) => x.kind === "account")).toHaveLength(4);
  });
  it("flags an email that did not go out, and shows chat in the right direction", () => {
    expect(t.find((x) => x.title === "Email: Pack offer")?.tone).toBe("oxblood");
    expect(t.find((x) => x.kind === "chat")?.title).toBe("They wrote to you");
  });
});

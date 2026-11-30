import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/settings-db", () => ({ getSettings: async () => ({}) }));

import { orderPacks, packRows } from "./automations";
import { describeReview } from "./review-call";

type P = Parameters<typeof packRows>[0][number];
const prod = (slug: string, name: string, pricePaise: number, extra: Partial<P> = {}): P => ({ slug, name, kind: "SINGLE", pricePaise, mrpPaise: null, mentorPricePaise: null, enrolledOnly: false, withAdmin: false, earlyBird: null, credits: [], summary: "", includes: [], ...extra }) as P;
const catalog = [
  prod("snap-mocks-5", "SNAP 5-pack", 24900), prod("snap-mocks-10", "SNAP 10-pack", 44900), prod("xat-mocks-15", "XAT 15-pack", 49900), prod("snap-xat-bundle", "SNAP + XAT 25-pack", 79900),
  prod("snap-upgrade-10", "Upgrade", 14900, { enrolledOnly: true }), prod("xat-addon-15", "XAT returning", 29900, { enrolledOnly: true }),
  prod("guidance-call", "Guidance call", 19900), prod("snap-test-mock", "SNAP test mock", 9900), prod("cat-mocks-10", "CAT 15-pack", 74900),
];

describe("packRows: the pitch lists every pack on sale", () => {
  it("lists all four live packs with prices, and nothing else (no add-ons, calls, the test mock or CAT)", () => {
    const rows = packRows(catalog, "SNAP");
    expect(rows.map((r) => r.k).sort()).toEqual(["SNAP + XAT 25-pack", "SNAP 10-pack", "SNAP 5-pack", "XAT 15-pack"]);
    expect(rows.find((r) => r.k === "SNAP 5-pack")?.v).toBe("₹249");
  });
  it("puts the exam they just did first", () => {
    expect(packRows(catalog, "XAT")[0].k).toMatch(/XAT/);
    expect(packRows(catalog, "SNAP")[0].k).toMatch(/SNAP/);
    expect(packRows(catalog, "XAT").slice(0, 2).map((r) => r.k)).toEqual(expect.arrayContaining(["XAT 15-pack", "SNAP + XAT 25-pack"]));
  });
  it("shows launch-price seats left", () => {
    const rows = packRows([prod("xat-mocks-15", "XAT 15-pack", 49900, { earlyBird: { pricePaise: 39900, limit: 10, seatsLeft: 3 } })], "XAT");
    expect(rows[0].v).toBe("₹399 · launch price, 3 seats left");
  });
  it("drops a pack that is switched off (it is not in the catalog)", () => {
    expect(packRows(catalog.filter((p) => p.slug !== "snap-mocks-5"), "SNAP").map((r) => r.k)).not.toContain("SNAP 5-pack");
  });
});

describe("orderPacks", () => {
  it("is stable and leaves other exams after", () => {
    expect(orderPacks([{ slug: "xat-mocks-15" }, { slug: "snap-mocks-5" }, { slug: "snap-mocks-10" }], "SNAP").map((p) => p.slug)).toEqual(["snap-mocks-5", "snap-mocks-10", "xat-mocks-15"]);
  });
});

describe("describeReview", () => {
  it("names the mock and the score", () => {
    expect(describeReview({ title: "SNAP 2026 Mock 3", score: 31, max: 60 })).toBe("Review of SNAP 2026 Mock 3, scored 31 / 60 (52%)");
  });
  it("copes with a mock that has no score", () => {
    expect(describeReview({ title: "SNAP 2026 Mock 3", score: null, max: null })).toBe("Review of SNAP 2026 Mock 3");
  });
});

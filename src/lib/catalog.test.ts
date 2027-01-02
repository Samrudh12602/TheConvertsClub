import { describe, expect, it } from "vitest";
import { PRODUCTS, SINGLES_ORDER } from "../../prisma/seed-data";
import { describeCredit, priceView } from "./pricing";

const bySlug = (s: string) => PRODUCTS.find((p) => p.slug === s)!;

describe("seed catalog matches the spec", () => {
  it("has the thirty-seven products at the specified prices", () => {
    expect(Object.fromEntries(PRODUCTS.map((p) => [p.slug, p.pricePaise / 100]))).toEqual({
      "call-convert-plus": 3999,
      "call-convert": 2499,
      "mock-pi": 499,
      "additional-pi": 399,
      "mock-gd": 149,
      wat: 199,
      "sop-detailed": 349,
      "sop-basic": 199,
      "quick-guidance": 249,
      "pi-one-to-one": 699,
      "strategy-call": 299,
      "review-call": 50,
      "snap-test-mock": 50,
      "snap-mocks-5": 499,
      "snap-mocks-10": 899,
      "snap-upgrade-10": 499,
      "panel-pi": 899,
      "panel-pi-upgrade": 399,
      "guidance-call": 199,
      "trial-mock-pi": 50,
      // interview-prep packages built around a need, and the institute rounds
      "interview-starter": 1199,
      "interview-sprint": 699,
      "fresher-kit": 1199,
      "workex-kit": 1149,
      "pi-power-pack": 1199,
      "gd-sprint": 349,
      "written-round-kit": 599,
      "panel-ready": 1599,
      "gim-achievers-pack": 1149,
      "glim-interview-pack": 899,
      "spjimr-interview-pack": 1199,
      "six-rounds-pack": 3199,
      "score-to-call": 2099,
      "xlri-interview-pack": 1299,
      "xim-interview-pack": 999,
      "imt-interview-pack": 1049,
      "tapmi-interview-pack": 1099,
    });
  });

  it("grants the specified credits for Call Convert", () => {
    expect(bySlug("call-convert").credits.map((c) => describeCredit(c))).toEqual([
      "4 mock PIs",
      "2 GD/GE batches",
      "1 WAT evaluation",
      "1 detailed SOP review",
      "1 strategy call",
    ]);
  });

  it("grants the specified credits for Call Convert Plus", () => {
    const q = (k: string) => bySlug("call-convert-plus").credits.find((c) => c.kind === k)?.quantity;
    expect([q("PI"), q("PANEL_PI"), q("GD"), q("WAT"), q("SOP_DETAILED"), q("SOP_REVISION"), q("STRATEGY")]).toEqual([4, 1, 3, 2, 1, 1, 2]);
  });

  it("only sells whole-rupee prices and never prices above MRP", () => {
    for (const p of PRODUCTS) {
      expect(Number.isInteger(p.pricePaise)).toBe(true);
      if (p.mrpPaise !== null) expect(p.pricePaise).toBeLessThan(p.mrpPaise);
    }
  });

  it("orders ten singles for the grid, all present", () => {
    expect(SINGLES_ORDER).toHaveLength(10);
    for (const s of SINGLES_ORDER) expect(bySlug(s).kind).toBe("SINGLE");
  });
});

describe("priceView", () => {
  // See pricing.test.ts for the general rule; this just confirms the real seed catalog follows it:
  // MRP struck through, pricePaise shown/charged by default, mentorPricePaise lower still with a code.
  it("shows Call Convert's public price with its real MRP struck through", () => {
    expect(priceView(bySlug("call-convert"))).toEqual({ payablePaise: 249900, strikePaise: 299900 });
  });
  it("Call Convert's mentor price is lower than its public price, which is lower than MRP", () => {
    const p = bySlug("call-convert");
    expect(p.mentorPricePaise).toBeLessThan(p.pricePaise);
    expect(p.pricePaise).toBeLessThan(p.mrpPaise!);
  });
  it("Additional PI keeps its real enrolled-tier price, not its MRP", () => {
    expect(priceView(bySlug("additional-pi")).payablePaise).toBe(39900);
  });
  it("leaves products without an MRP alone", () => {
    expect(priceView(bySlug("mock-pi")).strikePaise).toBeNull();
  });
});

describe("interview-prep packages", () => {
  const single = (k: string) => ({ PI: "mock-pi", GD: "mock-gd", WAT: "wat", SOP_DETAILED: "sop-detailed", STRATEGY: "strategy-call", PANEL_PI: "panel-pi" } as Record<string, string>)[k];
  /** The 15-mock XAT pack is the only way XAT mocks are sold, so one mock costs a fifteenth of it. */
  const xatEach = () => 49900 / 15; // the XAT pack (₹499 for 15) is created with the mocks, not in this seed list
  const slugs = ["interview-starter", "interview-sprint", "fresher-kit", "workex-kit", "pi-power-pack", "gd-sprint", "written-round-kit", "panel-ready", "gim-achievers-pack", "glim-interview-pack", "spjimr-interview-pack", "six-rounds-pack", "score-to-call", "xlri-interview-pack", "xim-interview-pack", "imt-interview-pack", "tapmi-interview-pack", "call-convert", "call-convert-plus"];
  it("every package costs less than buying its sessions one by one", () => {
    for (const slug of slugs) {
      const p = bySlug(slug);
      const sum = p.credits.reduce((t, c) => (c.kind === "XAT_MOCK" ? t + xatEach() * c.quantity : single(c.kind) ? t + bySlug(single(c.kind)).pricePaise * c.quantity : t), 0);
      expect(p.pricePaise, slug).toBeLessThan(sum);
    }
  });
  it("every pack except the single-purpose ones promises WhatsApp and chat mentorship, and no single session does", () => {
    for (const p of PRODUCTS) {
      const has = p.includes.some((i) => /whatsapp/i.test(i));
      if (p.kind === "BUNDLE" && !["gd-sprint", "written-round-kit"].includes(p.slug)) expect(has, p.slug).toBe(true);
      else expect(has, p.slug).toBe(false);
    }
  });
  it("early-bird prices are below the normal price", () => {
    for (const slug of slugs) { const p = bySlug(slug); if (p.earlyBird) expect(p.earlyBird.pricePaise, slug).toBeLessThan(p.pricePaise); }
  });
});

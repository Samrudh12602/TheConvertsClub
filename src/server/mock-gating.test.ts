import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {} }));
// These tests cover the CAT offers, which are dormant while CAT is closed for the season; they run as if CAT were on.
vi.mock("@/lib/cat", async (orig) => ({ ...(await orig<typeof import("@/lib/cat")>()), CAT_ON: true }));
vi.mock("@/lib/settings-db", () => ({ getSettings: async () => ({ gdpiComingSoon: true }) }));

import { accessFrom } from "./mocks";
import { catAddonEligible, catOfferSlugs, holdingsFor, holdingsOf, snapAddonEligible, snapAddonSlugs, snapStanding, offerSlugs, xatAddonEligible, xatOfferSlugs } from "./snap-offers";
import { studentStage } from "./student-kind";

/** A stand-in database that only knows enrollments by product slug. */
function fake(slugs: string[]) {
  const has = (f: { startsWith?: string; in?: string[] }, s: string) => (f.startsWith ? s.startsWith(f.startsWith) : true) && (f.in ? f.in.includes(s) : true);
  return { enrollment: { findMany: async ({ where }: { where: { product: { slug: { startsWith?: string; in?: string[] } } } }) => slugs.filter((s) => has(where.product.slug, s)).map((s) => ({ product: { slug: s } })) } } as never;
}
const holds = async (slugs: string[]) => holdingsFor(fake(slugs), "u");

describe("who holds which exam", () => {
  it("a SNAP buyer holds SNAP only, and a CAT buyer CAT only", async () => {
    expect(await holds(["snap-mocks-5"])).toEqual({ snap: true, cat: false, xat: false });
    // The test mock is free and never counts as holding SNAP: no returning-student price comes from it.
    expect(await holds(["snap-test-mock"])).toEqual({ snap: false, cat: false, xat: false });
    expect(await holds(["cat-mocks-10"])).toEqual({ snap: false, cat: true, xat: false });
  });
  it("the 1,499 bundle holds both", async () => expect(await holds(["snap-cat-bundle"])).toEqual({ snap: true, cat: true, xat: false }));
  it("the 1,999 SNAP + CAT + XAT pack holds SNAP and CAT too, and is offered nothing more", async () => {
    const h = await holds(["snap-cat-xat-bundle"]);
    expect(h).toEqual({ snap: true, cat: true, xat: true });
    expect(catOfferSlugs(h)).toEqual([]);
    expect(snapAddonSlugs(h)).toEqual([]);
    expect(xatOfferSlugs(h)).toEqual([]);
  });
  it("an add-on counts as holding that exam", async () => {
    expect(await holds(["snap-mocks-10", "cat-addon-10"])).toEqual({ snap: true, cat: true, xat: false });
    expect(await holds(["cat-mocks-10", "snap-addon-5"])).toEqual({ snap: true, cat: true, xat: false });
  });
  it("nothing bought holds nothing", async () => expect(await holds([])).toEqual({ snap: false, cat: false, xat: false }));
});

describe("the returning-student offers", () => {
  it("a SNAP-only student is offered the CAT add-on, and only that", () => {
    const h = { snap: true, cat: false, xat: false };
    expect(catAddonEligible(h)).toBe(true);
    expect(catOfferSlugs(h)).toEqual(["cat-addon-10"]);
    expect(snapAddonEligible(h)).toBe(false);
    expect(snapAddonSlugs(h)).toEqual([]);
  });
  it("a CAT-only student is offered 10 SNAP mocks and 5 SNAP mocks, and no CAT", () => {
    const h = { snap: false, cat: true, xat: false };
    expect(snapAddonEligible(h)).toBe(true);
    expect(snapAddonSlugs(h)).toEqual(["snap-addon-10", "snap-addon-5"]);
    expect(catOfferSlugs(h)).toEqual([]);
    expect(catAddonEligible(h)).toBe(false);
  });
  it("a bundle buyer is offered nothing more", () => {
    const h = { snap: true, cat: true, xat: false };
    expect(catOfferSlugs(h)).toEqual([]);
    expect(snapAddonSlugs(h)).toEqual([]);
    expect(catAddonEligible(h)).toBe(false);
    expect(snapAddonEligible(h)).toBe(false);
    expect(xatOfferSlugs(h)).toEqual(["xat-addon-15"]);
  });
  it("someone with neither sees the full-price CAT pack and the bundle, and no add-ons", () => {
    const h = { snap: false, cat: false, xat: false };
    expect(catOfferSlugs(h)).toEqual(["cat-mocks-10", "snap-cat-bundle", "cat-xat-bundle", "snap-cat-xat-bundle"]);
    expect(catAddonEligible(h)).toBe(false);
    expect(snapAddonEligible(h)).toBe(false);
  });
  it("a CAT student who adds 5 SNAP mocks is then offered the +5 upgrade", async () => {
    const st = await snapStanding(fake(["cat-mocks-10", "snap-addon-5"]), "u");
    expect(st.five).toBe(true);
    expect(offerSlugs(st)).toEqual(["snap-upgrade-10"]);
  });
  it("holdings combine standings", () => expect(holdingsOf({ test: false, five: true, ten: false, upgraded: false }, { pack: false, bundle: false })).toEqual({ snap: true, cat: false, xat: false }));
});

describe("free test mocks never earn a returning-student price", () => {
  it("a student who only has the SNAP test mock is offered the full-price CAT and XAT products, not the add-ons", async () => {
    const h = await holds(["snap-test-mock"]);
    expect(catOfferSlugs(h)).toEqual(["cat-mocks-10", "snap-cat-bundle", "cat-xat-bundle", "snap-cat-xat-bundle"]);
    expect(xatOfferSlugs(h)).toEqual(["xat-mocks-15", "snap-xat-bundle", "cat-xat-bundle", "snap-cat-xat-bundle"]);
    expect(catAddonEligible(h)).toBe(false);
    expect(xatAddonEligible(h)).toBe(false);
  });
  it("attempts on a test mock don't unlock an exam either", () => {
    expect(accessFrom({}, [])).toEqual({ SNAP: false, CAT: false, XAT: false });
  });
});

describe("XAT holdings and offers", () => {
  it("every XAT product holds XAT, and the bundles hold their other exam too", async () => {
    expect(await holds(["xat-mocks-15"])).toEqual({ snap: false, cat: false, xat: true });
    expect(await holds(["xat-addon-15"])).toEqual({ snap: false, cat: false, xat: true });
    expect(await holds(["snap-xat-bundle"])).toEqual({ snap: true, cat: false, xat: true });
    expect(await holds(["cat-xat-bundle"])).toEqual({ snap: false, cat: true, xat: true });
  });
  it("a SNAP-only or CAT-only student is offered the XAT add-on and nothing else for XAT", () => {
    for (const h of [{ snap: true, cat: false, xat: false }, { snap: false, cat: true, xat: false }]) {
      expect(xatAddonEligible(h)).toBe(true);
      expect(xatOfferSlugs(h)).toEqual(["xat-addon-15"]);
    }
  });
  it("an XAT-only student is offered the CAT add-on, and 10 or 5 SNAP at the returning prices", () => {
    const h = { snap: false, cat: false, xat: true };
    expect(catAddonEligible(h)).toBe(true);
    expect(catOfferSlugs(h)).toEqual(["cat-addon-10"]);
    expect(snapAddonEligible(h)).toBe(true);
    expect(snapAddonSlugs(h)).toEqual(["snap-addon-10", "snap-addon-5"]);
    expect(xatAddonEligible(h)).toBe(false);
    expect(xatOfferSlugs(h)).toEqual([]);
  });
  it("someone with SNAP and XAT is offered only the CAT add-on", () => {
    const h = { snap: true, cat: false, xat: true };
    expect(catOfferSlugs(h)).toEqual(["cat-addon-10"]);
    expect(snapAddonSlugs(h)).toEqual([]);
    expect(xatOfferSlugs(h)).toEqual([]);
  });
  it("someone with nothing sees the full-price XAT pack, its two bundles and the triple, and no add-ons", () => {
    const h = { snap: false, cat: false, xat: false };
    expect(xatOfferSlugs(h)).toEqual(["xat-mocks-15", "snap-xat-bundle", "cat-xat-bundle", "snap-cat-xat-bundle"]);
    expect(xatAddonEligible(h)).toBe(false);
  });
});

describe("access to an exam", () => {
  it("is given by credits, per exam, and never carries across", () => {
    expect(accessFrom({ SNAP_MOCK: 5 }, [])).toEqual({ SNAP: true, CAT: false, XAT: false });
    expect(accessFrom({ SNAP_TEST_MOCK: 1 }, [])).toEqual({ SNAP: false, CAT: false, XAT: false });
    expect(accessFrom({ CAT_MOCK: 10 }, [])).toEqual({ SNAP: false, CAT: true, XAT: false });
    expect(accessFrom({ SNAP_MOCK: 10, CAT_MOCK: 15 }, [])).toEqual({ SNAP: true, CAT: true, XAT: false });
    expect(accessFrom({ XAT_MOCK: 15 }, [])).toEqual({ SNAP: false, CAT: false, XAT: true });
  });
  it("is kept by an attempt, even with the credits all used", () => {
    expect(accessFrom({ CAT_MOCK: 0 }, ["CAT"])).toEqual({ SNAP: false, CAT: true, XAT: false });
  });
  it("is lost when a refund takes the credits back and nothing was attempted", () => {
    expect(accessFrom({ SNAP_MOCK: 0 }, [])).toEqual({ SNAP: false, CAT: false, XAT: false });
  });
  it("is nothing for someone with no credits", () => expect(accessFrom({}, [])).toEqual({ SNAP: false, CAT: false, XAT: false }));
});

describe("mock buyers are never interview-prep students", () => {
  const stageFake = (enrollments: string[], credits: string[]) => ({
    enrollment: { count: async ({ where }: { where: { product: { OR?: { slug: { startsWith: string } }[]; AND?: { slug: { not: { startsWith: string } } }[]; slug?: { notIn: string[] } } } }) => enrollments.filter((s) => {
      const p = where.product;
      return (!p.OR || p.OR.some((x) => s.startsWith(x.slug.startsWith))) && (!p.AND || p.AND.every((x) => !s.startsWith(x.slug.not.startsWith))) && (!p.slug || !p.slug.notIn.includes(s));
    }).length },
    creditLedger: { count: async ({ where }: { where: { kind: { in?: string[]; notIn?: string[] } } }) => credits.filter((k) => (!where.kind.in || where.kind.in.includes(k)) && (!where.kind.notIn || !where.kind.notIn.includes(k))).length },
    session: { count: async () => 0 }, review: { count: async () => 0 }, mockAttempt: { count: async () => 0 },
  }) as never;
  it("the bundle, the packs and every add-on make a mocks student", async () => {
    for (const [e, c] of [["snap-cat-bundle", ["SNAP_MOCK", "CAT_MOCK"]], ["snap-cat-xat-bundle", ["SNAP_MOCK", "CAT_MOCK", "XAT_MOCK"]], ["cat-addon-10", ["CAT_MOCK"]], ["snap-addon-5", ["SNAP_MOCK"]], ["snap-addon-10", ["SNAP_MOCK"]], ["cat-mocks-10", ["CAT_MOCK"]]] as const) {
      expect(await studentStage(stageFake([e], [...c]), "u")).toBe("mocks");
    }
  });
});

import type { db as Db } from "@/lib/db";
import { CAT_ON, CAT_ADDON_SLUG, CAT_BUNDLE_SLUG, CAT_SERIES_TOTAL, CAT_TEN_SLUG, CAT_XAT_BUNDLE_SLUG, SNAP_ADDON_FIVE_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_ADDON_SLUG, XAT_PACK_SLUG } from "@/lib/cat";

export const SNAP_TEST_SLUG = "snap-test-mock";
export const SNAP_FIVE_SLUG = "snap-mocks-5";
export const SNAP_TEN_SLUG = "snap-mocks-10";
/** +5 mocks for someone who bought the 5-pack, taking them to 10. */
export const SNAP_UPGRADE_SLUG = "snap-upgrade-10";
export const SNAP_SERIES_TOTAL = 10;

export interface SnapStanding { test: boolean; five: boolean; ten: boolean; upgraded: boolean }

/** What a student has bought from the SNAP range (active purchases only: a refunded one doesn't count). */
export async function snapStanding(client: Pick<typeof Db, "enrollment">, userId: string): Promise<SnapStanding> {
  const rows = await client.enrollment.findMany({ where: { userId, status: "ACTIVE", product: { slug: { startsWith: "snap-" } } }, select: { product: { select: { slug: true } } } });
  const has = (slug: string) => rows.some((r) => r.product.slug === slug);
  // The SNAP + CAT bundle and the returning-student add-ons carry the same SNAP mocks as the packs they match.
  return { test: has(SNAP_TEST_SLUG), five: has(SNAP_FIVE_SLUG) || has(SNAP_ADDON_FIVE_SLUG), ten: has(SNAP_TEN_SLUG) || has(CAT_BUNDLE_SLUG) || has(TRIPLE_SLUG) || has(SNAP_XAT_BUNDLE_SLUG) || has(SNAP_ADDON_TEN_SLUG), upgraded: has(SNAP_UPGRADE_SLUG) };
}

export interface CatStanding { pack: boolean; bundle: boolean }

/** What a student has bought from the CAT range (active purchases only). */
export async function catStanding(client: Pick<typeof Db, "enrollment">, userId: string): Promise<CatStanding> {
  const rows = await client.enrollment.findMany({ where: { userId, status: "ACTIVE", product: { slug: { in: [CAT_TEN_SLUG, CAT_BUNDLE_SLUG, CAT_ADDON_SLUG, TRIPLE_SLUG, CAT_XAT_BUNDLE_SLUG] } } }, select: { product: { select: { slug: true } } } });
  return { pack: rows.some((r) => r.product.slug === CAT_TEN_SLUG || r.product.slug === CAT_ADDON_SLUG), bundle: rows.some((r) => r.product.slug === CAT_BUNDLE_SLUG || r.product.slug === TRIPLE_SLUG || r.product.slug === CAT_XAT_BUNDLE_SLUG) };
}

/** Whether a student has the XAT mocks: the pack, the add-on or a bundle that includes them (active purchases only). */
export async function hasXat(client: Pick<typeof Db, "enrollment">, userId: string): Promise<boolean> {
  const rows = await client.enrollment.findMany({ where: { userId, status: "ACTIVE", product: { slug: { in: [XAT_PACK_SLUG, XAT_ADDON_SLUG, SNAP_XAT_BUNDLE_SLUG, CAT_XAT_BUNDLE_SLUG, TRIPLE_SLUG] } } }, select: { product: { select: { slug: true } } } });
  return rows.length > 0;
}

/**
 * Which exams a student holds, from what they bought. The basis of every returning-student price and of which mock products they may be sold.
 * `snap`: any SNAP mock product (the test mock, a pack, the upgrade, an add-on) or a bundle. `cat`: the CAT pack, the add-on or a bundle. `xat`: the XAT pack, the add-on or a bundle.
 */
export interface Holdings { snap: boolean; cat: boolean; xat: boolean }
// The SNAP test mock (once sold, now free) is deliberately not a holding: taking a test mock never earns the returning-student prices.
export const holdingsOf = (snap: SnapStanding, cat: CatStanding, xat = false): Holdings => ({ snap: snap.five || snap.ten || snap.upgraded, cat: cat.pack || cat.bundle, xat });

export async function holdingsFor(client: Pick<typeof Db, "enrollment">, userId: string): Promise<Holdings> {
  const [snap, cat, xat] = await Promise.all([snapStanding(client, userId), catStanding(client, userId), hasXat(client, userId)]);
  return holdingsOf(snap, cat, xat);
}

/** Someone with SNAP and/or XAT mocks and no CAT may buy the CAT mocks at the returning-student price. Nobody else may. */
export const catAddonEligible = (h: Holdings) => (h.snap || h.xat) && !h.cat;
/** Someone with CAT and/or XAT mocks and no SNAP may buy 10 or 5 SNAP mocks at the returning-student prices. Nobody else may. */
export const snapAddonEligible = (h: Holdings) => (h.cat || h.xat) && !h.snap;
/** Someone with SNAP and/or CAT mocks and no XAT may buy the XAT mocks at the returning-student price. Nobody else may. */
export const xatAddonEligible = (h: Holdings) => (h.snap || h.cat) && !h.xat;

/** The CAT products worth showing: the full-price pack and the bundles to someone with no exam yet, the add-on to someone who already holds another exam, nothing to a CAT holder. */
export function catOfferSlugs(h: Holdings): string[] {
  if (h.cat || !CAT_ON) return [];
  return h.snap || h.xat ? [CAT_ADDON_SLUG] : [CAT_TEN_SLUG, CAT_BUNDLE_SLUG, CAT_XAT_BUNDLE_SLUG, TRIPLE_SLUG];
}

/** The XAT products worth showing: the pack, its two-exam bundles and the triple to someone with no exam yet, the add-on to someone who holds another exam, nothing to an XAT holder. */
export function xatOfferSlugs(h: Holdings): string[] {
  if (h.xat) return [];
  if (h.snap || h.cat) return [XAT_ADDON_SLUG];
  return CAT_ON ? [XAT_PACK_SLUG, SNAP_XAT_BUNDLE_SLUG, CAT_XAT_BUNDLE_SLUG, TRIPLE_SLUG] : [XAT_PACK_SLUG, SNAP_XAT_BUNDLE_SLUG];
}

/** The SNAP add-ons for a CAT-only student (10 mocks, or 5). */
export function snapAddonSlugs(h: Holdings): string[] {
  return snapAddonEligible(h) ? [SNAP_ADDON_TEN_SLUG, SNAP_ADDON_FIVE_SLUG] : [];
}

export { CAT_SERIES_TOTAL };

/**
 * Which SNAP products to put in front of a student, in order:
 *  - nothing bought yet (the test mock is free, so it is not sold): the 5-pack and the 10-pack
 *  - the 5-pack: the +5 upgrade to 10
 *  - the 10-pack (or the upgrade): nothing more to sell
 */
export function offerSlugs(st: SnapStanding): string[] {
  if (st.ten || st.upgraded) return [];
  if (st.five) return [SNAP_UPGRADE_SLUG];
  return [SNAP_FIVE_SLUG, SNAP_TEN_SLUG];
}

/** Whether this student may buy the +5 upgrade: they hold the 5-pack and haven't already gone to 10. */
export function upgradeStatus(st: SnapStanding): { eligible: boolean; reason?: string } {
  if (st.ten || st.upgraded) return { eligible: false, reason: "You already have all 10 mocks." };
  if (!st.five) return { eligible: false, reason: "The upgrade is for students who bought the 5-mock pack." };
  return { eligible: true };
}

/** How many series mocks are live right now (the test mock is not counted). */
export async function seriesLive(client: Pick<typeof Db, "mock">, exam: "SNAP" | "CAT" | "XAT" = "SNAP"): Promise<number> {
  return client.mock.count({ where: { status: "PUBLISHED", isTest: false, exam, OR: [{ releaseAt: null }, { releaseAt: { lte: new Date() } }] } });
}

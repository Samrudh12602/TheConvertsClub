/**
 * CAT is closed for this season (the 2026 exam is done), so it is not offered anywhere public. Nothing is deleted: the CAT mocks, products and pages
 * are all still here. Next season: set this to true, deploy, and switch the CAT products back on in Admin > Products (cat-mocks-10, snap-cat-bundle,
 * cat-addon-10, cat-xat-bundle, snap-cat-xat-bundle). Students who already hold CAT mocks keep them either way.
 */
export const CAT_ON = false as boolean;
/**
 * SNAP is closed for this season too (SNAP 2026 is done), so SNAP mocks are not offered anywhere public. Nothing is deleted: the SNAP mocks, pages and
 * products are all still here, and students who already hold SNAP mocks keep them in their account. Next season: set this to true, deploy, and switch the
 * SNAP products back on in Admin > Products (snap-mocks-5, snap-mocks-10, snap-xat-bundle, snap-upgrade-10).
 */
export const SNAP_ON = false as boolean;
/** The exams currently on sale, in words: "XAT" now; "SNAP and XAT" or "CAT, SNAP and XAT" when those are back. */
export const EXAMS_LABEL = [CAT_ON ? "CAT" : null, SNAP_ON ? "SNAP" : null, "XAT"].filter(Boolean).join(", ").replace(/, (\w+)$/, " and $1");

/** The CAT mock range, the XAT range and the bundles. Prices live in the product table (Admin > Products); these are only the slugs and the exam's facts. */
export const CAT_TEN_SLUG = "cat-mocks-10";
/** SNAP and CAT mocks together. Starts with "snap-" so it counts as a SNAP purchase too. */
export const CAT_BUNDLE_SLUG = "snap-cat-bundle";
/** SNAP, CAT and XAT mocks together. */
export const TRIPLE_SLUG = "snap-cat-xat-bundle";
/** The 15 XAT mocks on their own. */
export const XAT_PACK_SLUG = "xat-mocks-15";
/** SNAP and XAT mocks together. Starts with "snap-" so it counts as a SNAP purchase too. */
export const SNAP_XAT_BUNDLE_SLUG = "snap-xat-bundle";
/** CAT and XAT mocks together. Starts with "cat-" so it counts as a CAT purchase too. */
export const CAT_XAT_BUNDLE_SLUG = "cat-xat-bundle";
/** How many mocks each exam's pack holds. The packs' credits in the product table must match. */
export const SNAP_SERIES_COUNT = 10;
export const CAT_SERIES_TOTAL = 15;
export const XAT_SERIES_TOTAL = 15;
export const BUNDLE_COUNT = SNAP_SERIES_COUNT + CAT_SERIES_TOTAL;
export const TRIPLE_COUNT = SNAP_SERIES_COUNT + CAT_SERIES_TOTAL + XAT_SERIES_TOTAL;
export const SNAP_XAT_COUNT = SNAP_SERIES_COUNT + XAT_SERIES_TOTAL;
export const CAT_XAT_COUNT = CAT_SERIES_TOTAL + XAT_SERIES_TOTAL;
/** The same CAT mocks at the returning-student price, sold only to someone who already has SNAP mocks and no CAT. */
export const CAT_ADDON_SLUG = "cat-addon-10";
/** SNAP mocks at the returning-student price, sold only to someone who has CAT mocks and no SNAP: 10 of them, or 5. */
export const SNAP_ADDON_TEN_SLUG = "snap-addon-10";
export const SNAP_ADDON_FIVE_SLUG = "snap-addon-5";
/** The XAT mocks at the returning-student price, sold only to someone who already has SNAP and/or CAT mocks and no XAT. */
export const XAT_ADDON_SLUG = "xat-addon-15";
export const ADDON_SLUGS = [CAT_ADDON_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_ADDON_FIVE_SLUG, XAT_ADDON_SLUG] as const;

/** The real CAT's shape, which these mocks follow exactly. */
export const CAT_FACTS = {
  questions: 68, minutes: 120, sectionMin: 40, marks: 204, mcq: "+3 / −1", tita: "+3 / 0",
  sections: [
    { short: "VARC", name: "Verbal Ability & Reading Comprehension", questions: 24 },
    { short: "DILR", name: "Data Interpretation & Logical Reasoning", questions: 22 },
    { short: "QA", name: "Quantitative Aptitude", questions: 22 },
  ],
} as const;

export const isCatProduct = (slug: string) => slug === CAT_TEN_SLUG || slug === CAT_BUNDLE_SLUG || slug === CAT_ADDON_SLUG || slug === TRIPLE_SLUG || slug === CAT_XAT_BUNDLE_SLUG;
export const isXatProduct = (slug: string) => slug === XAT_PACK_SLUG || slug === XAT_ADDON_SLUG || slug === SNAP_XAT_BUNDLE_SLUG || slug === CAT_XAT_BUNDLE_SLUG || slug === TRIPLE_SLUG;

/** XAT: the Xavier Aptitude Test, with its Decision Making section. Part 1 is three sections on one clock; General Knowledge is a separate last part. */
export const XAT_FACTS = {
  name: "XAT", full: "Xavier Aptitude Test", sectionNote: "with the Decision Making section", mocks: XAT_SERIES_TOTAL,
  questions: 95, minutes: 180, part1Min: 170, gkMin: 10, part1Questions: 75, marks: 75, mcq: "+1 / −0.25", freeSkips: 8, skipPenalty: "0.10",
  sections: [
    { short: "VALR", name: "Verbal Ability & Logical Reasoning", questions: 26 },
    { short: "DM", name: "Decision Making", questions: 21 },
    { short: "QA & DI", name: "Quantitative Aptitude & Data Interpretation", questions: 28 },
    { short: "GK", name: "General Knowledge", questions: 20 },
  ],
} as const;

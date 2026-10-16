/** The CAT mock range, the XAT range (coming soon) and the bundles. Prices live in the product table (Admin > Products); these are only the slugs and the exam's facts. */
export const CAT_TEN_SLUG = "cat-mocks-10";
/** SNAP and CAT mocks together. Starts with "snap-" so it counts as a SNAP purchase too. */
export const CAT_BUNDLE_SLUG = "snap-cat-bundle";
/** SNAP, CAT and XAT mocks together: the XAT ones are credits that open when the XAT mocks are released. */
export const TRIPLE_SLUG = "snap-cat-xat-bundle";
/** How many mocks each exam's pack holds. The packs' credits in the product table must match. */
export const SNAP_SERIES_COUNT = 10;
export const CAT_SERIES_TOTAL = 15;
export const XAT_SERIES_TOTAL = 15;
export const BUNDLE_COUNT = SNAP_SERIES_COUNT + CAT_SERIES_TOTAL;
export const TRIPLE_COUNT = SNAP_SERIES_COUNT + CAT_SERIES_TOTAL + XAT_SERIES_TOTAL;
/** The same CAT mocks at the returning-student price, sold only to someone who already has SNAP mocks and no CAT. */
export const CAT_ADDON_SLUG = "cat-addon-10";
/** SNAP mocks at the returning-student price, sold only to someone who has CAT mocks and no SNAP: 10 of them, or 5. */
export const SNAP_ADDON_TEN_SLUG = "snap-addon-10";
export const SNAP_ADDON_FIVE_SLUG = "snap-addon-5";
export const ADDON_SLUGS = [CAT_ADDON_SLUG, SNAP_ADDON_TEN_SLUG, SNAP_ADDON_FIVE_SLUG] as const;

/** The real CAT's shape, which these mocks follow exactly. */
export const CAT_FACTS = {
  questions: 68, minutes: 120, sectionMin: 40, marks: 204, mcq: "+3 / −1", tita: "+3 / 0",
  sections: [
    { short: "VARC", name: "Verbal Ability & Reading Comprehension", questions: 24 },
    { short: "DILR", name: "Data Interpretation & Logical Reasoning", questions: 22 },
    { short: "QA", name: "Quantitative Aptitude", questions: 22 },
  ],
} as const;

export const isCatProduct = (slug: string) => slug === CAT_TEN_SLUG || slug === CAT_BUNDLE_SLUG || slug === CAT_ADDON_SLUG || slug === TRIPLE_SLUG;

/** XAT: the Xavier Aptitude Test, with its Decision Making section. */
export const XAT_FACTS = { name: "XAT", full: "Xavier Aptitude Test", sectionNote: "with the Decision Making section", mocks: XAT_SERIES_TOTAL } as const;

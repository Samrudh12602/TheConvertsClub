/** The CAT mock range and the SNAP + CAT bundle. Prices live in the product table (Admin > Products); these are only the slugs and the exam's facts. */
export const CAT_TEN_SLUG = "cat-mocks-10";
/** 10 SNAP mocks and 10 CAT mocks together. Starts with "snap-" so it counts as a SNAP purchase too. */
export const CAT_BUNDLE_SLUG = "snap-cat-bundle";
export const CAT_SERIES_TOTAL = 10;

/** The real CAT's shape, which these mocks follow exactly. */
export const CAT_FACTS = {
  questions: 68, minutes: 120, sectionMin: 40, marks: 204, mcq: "+3 / −1", tita: "+3 / 0",
  sections: [
    { short: "VARC", name: "Verbal Ability & Reading Comprehension", questions: 24 },
    { short: "DILR", name: "Data Interpretation & Logical Reasoning", questions: 22 },
    { short: "QA", name: "Quantitative Aptitude", questions: 22 },
  ],
} as const;

export const isCatProduct = (slug: string) => slug === CAT_TEN_SLUG || slug === CAT_BUNDLE_SLUG;

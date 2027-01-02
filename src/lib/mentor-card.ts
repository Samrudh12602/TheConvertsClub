/** Limits for the words on a mentor's public card. Shared by the application form, the mentor's profile and the server. */
export const BIO_MIN = 30;
export const BIO_MAX = 300;
export const HIGHLIGHT_MAX = 60;
export const HIGHLIGHTS = 3;
export const SCORES_MAX = 120;
export const GOOD_FOR_MAX = 4;
/** The "good for" tags a mentor can pick. A fixed list keeps the cards comparable and the public page clean. */
export const GOOD_FOR = ["Freshers", "Work experience", "Engineers", "Commerce and arts grads", "Why MBA and goals", "Academics", "Stress interviews", "GD practice", "Gap years and low acads", "Career switch"] as const;

/** Up to three short lines, blanks dropped: the chips under the bio. */
export const toHighlights = (lines: readonly (string | undefined)[]): string[] =>
  lines.map((l) => (l ?? "").trim()).filter(Boolean).slice(0, HIGHLIGHTS);

/** Only tags from the list, each once, at most GOOD_FOR_MAX. */
export const toGoodFor = (tags: readonly unknown[]): string[] =>
  [...new Set(tags.filter((t): t is string => (GOOD_FOR as readonly unknown[]).includes(t)))].slice(0, GOOD_FOR_MAX);

/** "IIM C, XLRI" as a list. Long pieces are dropped: they are sentences, not school names. */
export const toSchools = (text: string): string[] =>
  text.split(/[,;\n]/).map((s) => s.trim()).filter((s) => s.length > 1 && s.length <= 40).slice(0, 20);

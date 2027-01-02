/** Limits for the words on a mentor's public card. Shared by the application form, the mentor's profile and the server. */
export const BIO_MIN = 30;
export const BIO_MAX = 300;
export const HIGHLIGHT_MAX = 60;
export const HIGHLIGHTS = 3;

/** Up to three short lines, blanks dropped: the chips under the bio. */
export const toHighlights = (lines: readonly (string | undefined)[]): string[] =>
  lines.map((l) => (l ?? "").trim()).filter(Boolean).slice(0, HIGHLIGHTS);

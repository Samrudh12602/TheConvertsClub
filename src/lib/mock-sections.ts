/**
 * Sectional timing (CAT): each section has its own clock, the sections run back to back, and when a section's time is up the
 * next one opens by itself. There is no going back to a section that has closed. Everything here is a pure function of the
 * moment the attempt started, so the server and the browser always agree on which section is open.
 */
export const sectionMs = (sectionMin: number) => sectionMin * 60_000;

/** Which section (0-based) is open at `now`. The last section stays "current" until the whole paper ends. */
export function currentSectionIndex(startedAtMs: number, sectionMin: number, sectionCount: number, nowMs: number): number {
  const elapsed = Math.max(0, nowMs - startedAtMs);
  return Math.max(0, Math.min(sectionCount - 1, Math.floor(elapsed / sectionMs(sectionMin))));
}

/** When section `index` closes. */
export const sectionEndMs = (startedAtMs: number, sectionMin: number, index: number) => startedAtMs + (index + 1) * sectionMs(sectionMin);

/**
 * May an answer for a question in section `qSection` still be saved? Only in the open section. A save that was already on its way
 * when a section closed gets a few seconds of grace, so the last answer of a section isn't lost.
 */
export function canSaveInSection(qSection: number, startedAtMs: number, sectionMin: number, sectionCount: number, nowMs: number, graceMs: number): boolean {
  const cur = currentSectionIndex(startedAtMs, sectionMin, sectionCount, nowMs);
  if (qSection === cur) return true;
  if (qSection === cur - 1) return nowMs - sectionEndMs(startedAtMs, sectionMin, qSection) <= graceMs;
  return false;
}

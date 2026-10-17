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

/**
 * Two-part paper (XAT): the sections before the last share one clock and can be switched freely (Part 1); the last section
 * (General Knowledge) is a separate, locked part with its own short clock. It opens when Part 1 ends, or sooner if the student
 * chooses to go on to it. Like the sectional rules above, everything is a function of timestamps, so server and browser agree.
 */
export const part1Ms = (durationMin: number, lastPartMin: number) => (durationMin - lastPartMin) * 60_000;

/** When the last part opens: at the end of Part 1, or earlier if the student chose to go on. */
export function part2StartMs(startedAtMs: number, durationMin: number, lastPartMin: number, part2AtMs: number | null): number {
  const natural = startedAtMs + part1Ms(durationMin, lastPartMin);
  return part2AtMs !== null ? Math.min(natural, part2AtMs) : natural;
}

/** A browser clock can run a moment behind the server's: the last part may be saved to this soon before it opens. */
const OPEN_SLACK_MS = 3_000;

/** May an answer for a question in section `qSection` be saved now? The last part only once it is open; Part 1 only until it closes (plus a little grace for a save in flight). */
export function canSaveInParts(qSection: number, sectionCount: number, startedAtMs: number, durationMin: number, lastPartMin: number, part2AtMs: number | null, nowMs: number, graceMs: number): boolean {
  const p2 = part2StartMs(startedAtMs, durationMin, lastPartMin, part2AtMs);
  if (qSection === sectionCount - 1) return nowMs >= p2 - OPEN_SLACK_MS;
  return nowMs <= p2 + graceMs;
}

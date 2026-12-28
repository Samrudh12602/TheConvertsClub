import { istDate, istInstant } from "@/lib/guidance-slots";

/**
 * "Request a time": when bookings need approval (Settings > booking mode), a student does not pick from published slots. They ask for two 1-hour times,
 * between 10 am and midnight, India time, and the admin confirms one, hands it to a mentor, or suggests another. The first choice is the session's start;
 * the second is kept in the session's notes.
 */
export const REQUEST_DAYS_AHEAD = 45;
/** The hours a session can start: 10 am to 11 pm (the last one ends at midnight). */
export const HOURS = Array.from({ length: 14 }, (_, i) => i + 10);

export const hourLabel = (h: number) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? "am" : "pm"}`;
export const requestInstant = (date: string, hour: number) => istInstant(date, hour);

/** Returns what is wrong with the two chosen times, or null if they are fine. */
export function timesProblem(first: Date, second: Date, now: Date, minLeadHours: number): string | null {
  for (const d of [first, second]) {
    if (Number.isNaN(d.getTime())) return "Choose a date and an hour for both times.";
    const hour = new Date(d.getTime() + 330 * 60_000).getUTCHours();
    if (istInstant(istDate(d), hour).getTime() !== d.getTime()) return "Times start on the hour.";
    if (!HOURS.includes(hour)) return "Sessions run between 10 am and midnight.";
    if (d.getTime() < now.getTime() + minLeadHours * 3_600_000) return `Pick times at least ${minLeadHours} hours from now.`;
    if (d.getTime() > now.getTime() + REQUEST_DAYS_AHEAD * 86_400_000) return `Pick a date within ${REQUEST_DAYS_AHEAD} days.`;
  }
  return first.getTime() === second.getTime() ? "Choose two different times." : null;
}

export const secondNote = (d: Date) => `ALT:${d.toISOString()}`;
export function secondChoice(notes: string | null | undefined): Date | null {
  const m = /^ALT:(.+)$/.exec(notes ?? "");
  const d = m ? new Date(m[1]) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
}

/**
 * The time windows a guidance-call buyer can choose from: seven 2-hour windows a day, 10:00 to midnight, India time.
 * The buyer picks two; the admin picks one of them and sets the exact minute. All times are IST (UTC+5:30, no daylight saving).
 */
const IST_OFFSET_MIN = 330;
const DAY_MS = 86_400_000;

/** Start hour (IST) of each 2-hour window: 10-12, 12-2, 2-4, 4-6, 6-8, 8-10, 10-12 at night. */
export const SLOT_START_HOURS = [10, 12, 14, 16, 18, 20, 22] as const;
export const SLOT_HOURS = 2;
/** The picker opens on the next three days; "another day" reaches this far. */
export const DEFAULT_DAYS = 3;
export const MAX_DAYS_AHEAD = 45;

/** "YYYY-MM-DD" of an instant, on the IST calendar. */
export function istDate(d: Date): string {
  return new Date(d.getTime() + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

/** The instant of a given IST wall-clock time. */
export function istInstant(date: string, hour: number, minute = 0): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hour, minute) - IST_OFFSET_MIN * 60_000);
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) + n * DAY_MS).toISOString().slice(0, 10);
}

/** The first day a call can be booked for: tomorrow, so there is always time for the admin to answer. */
export const firstBookableDate = (now: Date) => addDays(istDate(now), 1);

/** Tomorrow and the two days after it. */
export const defaultDates = (now: Date) => Array.from({ length: DEFAULT_DAYS }, (_, i) => addDays(firstBookableDate(now), i));

export const lastBookableDate = (now: Date) => addDays(istDate(now), MAX_DAYS_AHEAD);

export const slotsOn = (date: string): Date[] => SLOT_START_HOURS.map((h) => istInstant(date, h));

/** True when the instant is exactly the start of one of the windows, on a day the buyer may choose. */
export function isValidSlot(start: Date, now: Date): boolean {
  if (Number.isNaN(start.getTime())) return false;
  const date = istDate(start);
  if (date < firstBookableDate(now) || date > lastBookableDate(now)) return false;
  return slotsOn(date).some((s) => s.getTime() === start.getTime());
}

/** True when `at` falls inside the 2-hour window that starts at `windowStart`. */
export const withinWindow = (at: Date, windowStart: Date) => at.getTime() >= windowStart.getTime() && at.getTime() < windowStart.getTime() + SLOT_HOURS * 3_600_000;

const hourLabel = (h: number) => `${((h + 11) % 12) + 1}${h % 24 >= 12 && h % 24 !== 0 ? " pm" : " am"}`;
/** "10 am – 12 pm". */
export function slotLabel(start: Date): string {
  const h = new Date(start.getTime() + IST_OFFSET_MIN * 60_000).getUTCHours();
  return `${hourLabel(h)} – ${hourLabel((h + SLOT_HOURS) % 24)}`;
}

/** "Fri 16 Oct, 2 pm – 4 pm". */
export function slotFull(start: Date): string {
  const day = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" }).format(start);
  return `${day}, ${slotLabel(start)}`;
}

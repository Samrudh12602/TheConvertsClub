import { BUSINESS } from "@/lib/business";
import { sendEmail } from "@/server/email";
import { calendarConfigured, upsertCalendarEvent } from "@/server/google-calendar";
import { buildInvite } from "@/server/ics";

/**
 * Instant "something happened on the site" emails to the owner's own inbox, so nothing waits to be noticed in the admin.
 * One place for every event: a payment, a refund, a signup, a message, an application, a booking, a finished mock.
 * Never throws and never blocks the action that caused it.
 */
const FALLBACK_OWNER = "samdhaimodkar@gmail.com";

export const ownerEmail = () => process.env.OWNER_ALERT_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim() || FALLBACK_OWNER;

export interface OwnerAlert {
  /** Short, scannable: becomes the subject and the heading. */
  title: string;
  /** One or two sentences of what happened. */
  body?: string;
  details?: { k: string; v: string }[];
  /** Where in the admin to act on it. */
  href?: string;
  /** Skip for test and demo accounts. */
  isDemo?: boolean;
}

export async function alertOwner(a: OwnerAlert): Promise<void> {
  if (a.isDemo) return;
  try {
    await sendEmail({
      template: "owner_alert", to: ownerEmail(), url: a.href ?? "/admin", details: a.details,
      vars: { title: a.title.slice(0, 140), body: a.body ?? a.title },
    });
  } catch (e) {
    console.error("owner alert failed", e);
  }
}

/** Pulls the useful bits of a person into alert lines. */
export const who = (u: { name?: string | null; email?: string | null; phone?: string | null }) =>
  [u.name?.replace(/\s*\(demo.*?\)/, ""), u.email, u.phone].filter(Boolean).join(" · ") || "a student";

export interface CalendarEntry {
  /** Stable per call or session, so a change updates the same event. */
  uid: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  description?: string;
  /** The Zoom link: becomes the event's location. */
  url?: string | null;
  status?: "CONFIRMED" | "TENTATIVE" | "CANCELLED";
  isDemo?: boolean;
}

const when = (d: Date) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).format(d) + " IST";

/**
 * Puts a call or session on the owner's Google Calendar: written directly when a Google service account is configured,
 * otherwise by emailing a calendar invitation (the same UID again moves or updates the event). Never throws, and never blocks what scheduled it.
 */
export async function addToOwnerCalendar(c: CalendarEntry): Promise<void> {
  if (c.isDemo) return;
  // With a Google service account set up, the event is written straight to the calendar: no email, always lands.
  if (calendarConfigured()) {
    try {
      await upsertCalendarEvent({ uid: c.uid, title: c.title, startsAt: c.startsAt, endsAt: c.endsAt, description: c.description, location: c.url, status: c.status });
      return;
    } catch (e) {
      console.error("google calendar failed, falling back to an invitation email", e);
    }
  }
  try {
    const to = ownerEmail();
    const ical = buildInvite({ uid: c.uid, title: c.title, startsAt: c.startsAt, endsAt: c.endsAt, description: c.description, url: c.url, status: c.status, organizer: BUSINESS.supportEmail, attendee: to });
    await sendEmail({
      template: "calendar_invite", to, url: "/admin",
      vars: { title: c.title.slice(0, 140), body: `${when(c.startsAt)}.${c.url ? ` Zoom: ${c.url}` : ""}` },
      ical: { method: c.status === "CANCELLED" ? "CANCEL" : "REQUEST", content: ical },
    });
  } catch (e) {
    console.error("calendar invite failed", e);
  }
}

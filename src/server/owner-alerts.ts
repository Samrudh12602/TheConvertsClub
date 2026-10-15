import { sendEmail } from "@/server/email";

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

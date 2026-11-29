import { db } from "@/lib/db";

/** The Setting row behind the Follow-ups on/off switch. Not part of the Settings form, so saving that form never touches it. */
export const FOLLOW_UPS_KEY = "followUpsOn";

/**
 * Whether the automatic follow-up and sales emails are on. On unless an admin has switched them off. Read straight from the database,
 * not the cached settings, so flipping the switch takes effect for the very next run.
 */
export async function followUpsEnabled(): Promise<boolean> {
  const row = await db.setting.findUnique({ where: { key: FOLLOW_UPS_KEY } }).catch(() => null);
  return row ? row.value !== false : true;
}

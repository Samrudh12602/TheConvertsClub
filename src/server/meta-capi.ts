import { createHash } from "node:crypto";

/**
 * Meta Conversions API: tells Meta about a sign-up from our server, as well as from the visitor's browser (the Pixel).
 * The browser alone misses people with ad blockers, privacy settings or a closed tab; the server never does. Both send the same
 * event id, so Meta counts each sign-up once. Off until META_CAPI_ACCESS_TOKEN is set (the Pixel id is NEXT_PUBLIC_META_PIXEL_ID).
 * What Meta receives: the event, a one-way hash of the email, the browser's own Meta cookies, IP and browser name. Never the email itself.
 */
const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

export const capiEnabled = () => Boolean(process.env.META_CAPI_ACCESS_TOKEN && process.env.NEXT_PUBLIC_META_PIXEL_ID);

export interface MetaEvent {
  name: "Lead" | "CompleteRegistration" | "Purchase" | string;
  /** The same id the browser Pixel sends for this event, so Meta de-duplicates the pair. */
  eventId: string;
  sourceUrl?: string;
  email?: string;
  externalId?: string;
  ip?: string;
  userAgent?: string;
  /** The visitor's `_fbp` and `_fbc` cookies. `_fbc` carries the ad click, which is what ties the sign-up to the ad. */
  fbp?: string;
  fbc?: string;
  custom?: Record<string, string | number | boolean>;
  /** Unix seconds. Defaults to now. */
  time?: number;
}

/** The request body Meta expects. Exported for tests. */
export function buildCapiPayload(e: MetaEvent, testCode?: string) {
  const user: Record<string, unknown> = {};
  if (e.email) user.em = [sha(e.email)];
  if (e.externalId) user.external_id = [sha(e.externalId)];
  if (e.ip) user.client_ip_address = e.ip;
  if (e.userAgent) user.client_user_agent = e.userAgent;
  if (e.fbp) user.fbp = e.fbp;
  if (e.fbc) user.fbc = e.fbc;
  return {
    data: [{ event_name: e.name, event_time: e.time ?? Math.floor(Date.now() / 1000), event_id: e.eventId, action_source: "website", ...(e.sourceUrl ? { event_source_url: e.sourceUrl } : {}), user_data: user, ...(e.custom ? { custom_data: e.custom } : {}) }],
    ...(testCode ? { test_event_code: testCode } : {}),
  };
}

/** Sends one event. Never throws and never blocks the sign-up: a Meta outage must not cost anyone their login link. */
export async function sendMetaEvent(e: MetaEvent): Promise<void> {
  if (!capiEnabled()) return;
  try {
    const url = `https://graph.facebook.com/v21.0/${process.env.NEXT_PUBLIC_META_PIXEL_ID}/events?access_token=${encodeURIComponent(process.env.META_CAPI_ACCESS_TOKEN as string)}`;
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(buildCapiPayload(e, process.env.META_TEST_EVENT_CODE || undefined)), signal: AbortSignal.timeout(5000) });
    if (!res.ok) console.error("meta capi", res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.error("meta capi failed", err);
  }
}

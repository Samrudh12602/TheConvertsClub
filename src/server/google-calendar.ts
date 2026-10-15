import { createHash, createSign } from "node:crypto";

/**
 * Writes events straight onto the owner's Google Calendar through a service account that the owner has shared the
 * calendar with ("Make changes to events"). No consent screen, no refresh token that expires.
 *
 * Env: GOOGLE_CALENDAR_SERVICE_ACCOUNT (the key JSON, or the same JSON base64-encoded) and GOOGLE_CALENDAR_ID
 * (the calendar to write to; the owner's Gmail address for their main calendar).
 */
export interface CalendarEvent {
  uid: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  description?: string;
  location?: string | null;
  status?: "CONFIRMED" | "TENTATIVE" | "CANCELLED";
}

interface ServiceAccount { client_email: string; private_key: string; token_uri?: string }

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export function readServiceAccount(raw = process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT): ServiceAccount | null {
  if (!raw?.trim()) return null;
  const text = raw.trim().startsWith("{") ? raw.trim() : Buffer.from(raw.trim(), "base64").toString("utf8");
  try {
    const j = JSON.parse(text) as Partial<ServiceAccount>;
    return j.client_email && j.private_key ? { client_email: j.client_email, private_key: j.private_key.replace(/\\n/g, "\n"), token_uri: j.token_uri } : null;
  } catch { return null; }
}

export const calendarConfigured = () => Boolean(readServiceAccount() && process.env.GOOGLE_CALENDAR_ID?.trim());

/** Google event ids are 5 to 1024 characters from a-v and 0-9, so a hash of our uid is stable and valid. */
export const eventIdFor = (uid: string) => "tcc" + createHash("sha1").update(uid).digest("hex");

export function signAssertion(sa: ServiceAccount, now = new Date()): string {
  const iat = Math.floor(now.getTime() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/calendar.events", aud: sa.token_uri ?? "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 }));
  const sig = createSign("RSA-SHA256").update(`${head}.${claims}`).sign(sa.private_key);
  return `${head}.${claims}.${b64url(sig)}`;
}

async function accessToken(sa: ServiceAccount): Promise<string> {
  const res = await fetch(sa.token_uri ?? "https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signAssertion(sa) }),
  });
  const j = (await res.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
  if (!res.ok || !j.access_token) throw new Error(`Google token: ${j.error_description ?? res.status}`);
  return j.access_token;
}

export function toGoogleEvent(e: CalendarEvent) {
  return {
    id: eventIdFor(e.uid),
    summary: e.title,
    description: e.description,
    location: e.location ?? undefined,
    start: { dateTime: e.startsAt.toISOString() },
    end: { dateTime: e.endsAt.toISOString() },
    status: e.status === "CANCELLED" ? "cancelled" : e.status === "TENTATIVE" ? "tentative" : "confirmed",
    reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 15 }] },
  };
}

/** Adds the event, or updates it when it already exists (the same uid is the same event). */
export async function upsertCalendarEvent(e: CalendarEvent): Promise<void> {
  const sa = readServiceAccount();
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim();
  if (!sa || !calendarId) throw new Error("Google Calendar is not configured.");
  const token = await accessToken(sa);
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;
  const body = toGoogleEvent(e);
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const ins = await fetch(base, { method: "POST", headers, body: JSON.stringify(body) });
  if (ins.ok) return;
  if (ins.status === 409) {
    const upd = await fetch(`${base}/${body.id}`, { method: "PUT", headers, body: JSON.stringify(body) });
    if (upd.ok) return;
    throw new Error(`Google Calendar update failed: ${upd.status} ${(await upd.text()).slice(0, 200)}`);
  }
  throw new Error(`Google Calendar insert failed: ${ins.status} ${(await ins.text()).slice(0, 200)}`);
}

/**
 * Meta Pixel helpers (browser only). The pixel loads only when NEXT_PUBLIC_META_PIXEL_ID is set, so local development sends nothing.
 * Event parameters carry no personal data: never a name, email or phone number.
 */
declare global { interface Window { fbq?: (...args: unknown[]) => void } }

export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

type Params = Record<string, string | number | boolean>;

/** Fires fbq('track', event, params). The pixel script loads after the page, so this waits (up to ~6 s) for it instead of dropping the event. */
export function pixel(event: string, params?: Params, eventId?: string): void {
  if (!PIXEL_ID || typeof window === "undefined") return;
  const send = () => { window.fbq?.("track", event, params ?? {}, eventId ? { eventID: eventId } : undefined); };
  if (window.fbq) { send(); return; }
  let tries = 0;
  const t = setInterval(() => { if (window.fbq) { clearInterval(t); send(); } else if (++tries > 30) clearInterval(t); }, 200);
}

/** Runs `fn` the first time it is called with this key in this browser, so a refresh or the back button never fires an event twice. */
export function once(key: string, fn: () => void): void {
  const k = `tcc_px_${key}`;
  try {
    if (window.localStorage.getItem(k)) return;
    window.localStorage.setItem(k, "1");
  } catch {
    try { if (window.sessionStorage.getItem(k)) return; window.sessionStorage.setItem(k, "1"); } catch { /* storage blocked: fire once per page load at worst */ }
  }
  fn();
}

/** The short-lived cookie the server sets after a sign-up, which the next page turns into a CompleteRegistration event. */
export const PIXEL_COOKIE = "tcc_px";

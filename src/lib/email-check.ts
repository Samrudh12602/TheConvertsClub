/**
 * Email-quality checks for the ad sign-up. Cold ad traffic types a lot of mistyped and throwaway addresses; a mistyped one never receives the
 * login link (a lost lead and a wasted ad rupee), and a throwaway one is not a real lead. Pure functions, no network, shared by the form and the server.
 */

const domainOf = (email: string) => email.trim().toLowerCase().split("@")[1] ?? "";

/** Throwaway-inbox services. Not exhaustive on purpose: it stops the common ones without ever blocking a real mailbox. */
const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "sharklasers.com", "10minutemail.com", "10minutemail.net", "tempmail.com", "temp-mail.org",
  "temp-mail.io", "tempmail.net", "tempail.com", "tempr.email", "yopmail.com", "yopmail.net", "trashmail.com", "trashmail.net", "getnada.com", "nada.email", "dispostable.com",
  "throwawaymail.com", "maildrop.cc", "fakeinbox.com", "mintemail.com", "emailondeck.com", "mohmal.com", "discard.email", "moakt.com", "spamgourmet.com", "burnermail.io",
  "mailnesia.com", "mytemp.email", "mail.tm", "inboxkitten.com", "fakemail.net", "tmpmail.org", "tmpmail.net", "dropmail.me", "emailfake.com", "cs.email", "luxusmail.org",
]);

export const isDisposableEmail = (email: string) => DISPOSABLE.has(domainOf(email));

/** Typos we are certain about: the exact misspelling and what it should be. */
const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.comm": "gmail.com", "gmail.om": "gmail.com",
  "gnail.com": "gmail.com", "gamil.com": "gmail.com", "gmaill.com": "gmail.com", "gmal.com": "gmail.com", "gmeil.com": "gmail.com", "gmil.com": "gmail.com", "gmail.vom": "gmail.com",
  "gimail.com": "gmail.com", "gmail.coom": "gmail.com", "gmali.com": "gmail.com", "googlemail.con": "googlemail.com",
  "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com", "yahoo.co": "yahoo.com", "yhoo.com": "yahoo.com", "yahho.com": "yahoo.com", "yahoo.cm": "yahoo.com",
  "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmai.com": "hotmail.com", "hotnail.com": "hotmail.com",
  "outlok.com": "outlook.com", "outllok.com": "outlook.com", "outlook.con": "outlook.com", "outlock.com": "outlook.com", "outook.com": "outlook.com",
  "iclod.com": "icloud.com", "icloud.con": "icloud.com", "iclould.com": "icloud.com", "icoud.com": "icloud.com",
  "rediffmial.com": "rediffmail.com", "rediffmail.con": "rediffmail.com",
};

/** If the address looks mistyped, the corrected address to offer, otherwise null. Never changes the part before the @. */
export function suggestEmailFix(email: string): string | null {
  const e = email.trim().toLowerCase();
  const at = e.lastIndexOf("@");
  if (at < 1) return null;
  const fixed = TYPOS[e.slice(at + 1)];
  return fixed ? `${e.slice(0, at)}@${fixed}` : null;
}

import { randomBytes, createHash } from "node:crypto";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/env";

/** "No expiry" for a login link: far enough away that it never matters, while still a real date the database and Auth.js can store and compare. */
export const NEVER_EXPIRES = new Date("2999-12-31T00:00:00.000Z");

/**
 * An account made from the /start page has no password yet and is marked "must set one". Until its owner has logged in once and chosen a
 * password, this is true. Such an account's login link is one-use and never expires (see `createLoginLink`).
 */
export const isPendingFirstLogin = (u: { mustChangePassword: boolean; passwordHash: string | null } | null | undefined): boolean =>
  Boolean(u && u.mustChangePassword && !u.passwordHash);

/**
 * One-click login link, compatible with Auth.js's email provider: it stores sha256(token + AUTH_SECRET) and consumes it at
 * /api/auth/callback/resend. Auth.js deletes the row the moment it is used, so every link works exactly once.
 *
 * Normally a link is good for 24 hours. For someone who signed up on /start and has not yet logged in for the first time, it never
 * expires: they may open the email days later, and it must still work. It stays a one-use link, and the first thing they do after it
 * is choose a password, so it can never be used to get back in later.
 */
export async function createLoginLink(email: string, callbackPath = "/go"): Promise<string> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  const identifier = email.trim().toLowerCase();
  const account = await db.user.findUnique({ where: { email: identifier }, select: { mustChangePassword: true, passwordHash: true } });
  const expires = isPendingFirstLogin(account) ? NEVER_EXPIRES : new Date(Date.now() + 24 * 3_600_000);
  const token = randomBytes(32).toString("hex");
  await db.verificationToken.create({
    data: { identifier, token: createHash("sha256").update(`${token}${secret}`).digest("hex"), expires },
  });
  const qs = new URLSearchParams({ callbackUrl: `${appUrl()}${callbackPath}`, token, email: identifier });
  return `${appUrl()}/api/auth/callback/resend?${qs}`;
}

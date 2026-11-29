"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { CAT_ON } from "@/lib/cat";
import { isDisposableEmail, suggestEmailFix } from "@/lib/email-check";
import { REQUIRED_DOCS } from "@/lib/legal";
import { audit } from "@/server/audit";
import { sendEmail } from "@/server/email";
import { createLoginLink } from "@/server/magic-link";
import { recordAcceptance, requestMeta } from "@/server/legal-acceptance";
import { alertOwner } from "@/server/owner-alerts";
import { rateLimit } from "@/server/ratelimit";

const schema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter your email address").email("That doesn't look like an email address").max(200),
  exam: z.enum(["SNAP", "CAT", "XAT", "ALL", ""]).default(""),
  website: z.string().max(200).optional(),
  /** Where the visit came from (the ad's utm tags). Kept only to see which ad brings real students; never shown to anyone but the owner. */
  src: z.object({ source: z.string().max(60).optional(), campaign: z.string().max(100).optional(), content: z.string().max(100).optional(), fbclid: z.boolean().optional() }).optional(),
});

export type QuickStartResult = { ok: true; created: boolean } | { ok: false; error: string };

const EXAMS: Record<string, string[]> = { SNAP: ["SNAP"], CAT: ["CAT"], XAT: ["XAT"], ALL: CAT_ON ? ["SNAP", "CAT", "XAT"] : ["SNAP", "XAT"], "": [] };

/**
 * The /start sign-up: an email address and nothing else. We make the student account (if there is none yet) and email a temporary login link,
 * good for one use and 24 hours. Tapping it signs them in and, the first time, opens the profile setup before the dashboard. Nobody is
 * signed in just for typing an address, so nobody can get into someone else's account, and a working link proves the address is theirs.
 * The terms are accepted by continuing, and recorded like any sign-up.
 */
export async function quickStartAction(input: { email: string; exam: string; website?: string; src?: { source?: string; campaign?: string; content?: string; fbclid?: boolean } }): Promise<QuickStartResult> {
  try {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
    const { email, exam, src } = parsed.data;
    if (isDisposableEmail(email)) return { ok: false, error: "Please use your real email address (Gmail, Outlook or similar). Your login link and your score report come to it." };
    const fix = suggestEmailFix(email);
    if (fix) return { ok: false, error: `That address looks mistyped. Did you mean ${fix}?` };
    if (parsed.data.website) return { ok: true, created: false }; // a bot filled the hidden field: pretend it worked
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const [byIp, byEmail] = await Promise.all([rateLimit(`quickstart-ip:${ip}`, 10, 3600), rateLimit(`quickstart-email:${email}`, 5, 3600)]);
    if (!byIp.ok || !byEmail.ok) return { ok: false, error: "Too many attempts. Wait a little and try again." };

    let created = false;
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (!existing) {
      const user = await db.user.create({ data: { email, role: "STUDENT" } });
      await db.studentProfile.create({ data: { userId: user.id, examsAppearing: EXAMS[exam] ?? [] } });
      const meta = await requestMeta();
      await recordAcceptance({ userId: user.id, docs: REQUIRED_DOCS.STUDENT, source: "signup", ...meta });
      await audit({ actorId: user.id, action: "auth.signup", entity: "User", entityId: user.id, ip, after: { via: "start", exam: exam || null, ...(src ?? {}) } });
      const from = src?.campaign || src?.source || (src?.fbclid ? "a Meta ad" : "");
      await alertOwner({ title: `New student signed up: ${email}`, body: `${email} joined from the /start page${exam ? ` (${exam})` : ""}${from ? `, from ${from}` : ""} with just an email address.`, href: `/admin/students/${user.id}` });
      created = true;
    }
    // The same email for a new and an existing account. The dashboard sends a first-time student to the profile setup once.
    const r = await sendEmail({ template: "quickstart_link", to: email, url: await createLoginLink(email, "/student") });
    if (r.status === "FAILED") return { ok: false, error: "We couldn't send the email just now. Please try again in a minute." };
    return { ok: true, created };
  } catch (e) {
    console.error("quickStart", e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

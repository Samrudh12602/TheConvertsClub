"use server";

import { cookies, headers } from "next/headers";
import { z } from "zod";
import { signIn } from "@/auth";
import { db } from "@/lib/db";
import { REQUIRED_DOCS } from "@/lib/legal";
import { PIXEL_COOKIE } from "@/lib/meta-pixel";
import { audit } from "@/server/audit";
import { createVerifyEmailLink } from "@/server/auth-tokens";
import { sendEmail } from "@/server/email";
import { createLoginLink } from "@/server/magic-link";
import { recordAcceptance, requestMeta } from "@/server/legal-acceptance";
import { alertOwner } from "@/server/owner-alerts";
import { rateLimit } from "@/server/ratelimit";

const schema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter your email address").email("That doesn't look like an email address").max(200),
  exam: z.enum(["SNAP", "CAT", "XAT", "ALL", ""]).default(""),
  website: z.string().max(200).optional(),
});

export type QuickStartResult = { ok: true; go: string } | { ok: true; sent: true } | { ok: false; error: string };

const EXAMS: Record<string, string[]> = { SNAP: ["SNAP"], CAT: ["CAT"], XAT: ["XAT"], ALL: ["SNAP", "CAT", "XAT"], "": [] };

/**
 * The /start sign-up: an email address and nothing else. A new address gets a student account straight away (no password for now: they can
 * set one later), is signed in, and lands on their free mock. An address that already has an account is sent a login link instead, so nobody
 * can walk into someone else's account by typing their email. The terms are accepted by continuing, and recorded like any sign-up.
 */
export async function quickStartAction(input: { email: string; exam: string; website?: string }): Promise<QuickStartResult> {
  try {
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
    const { email, exam } = parsed.data;
    if (parsed.data.website) return { ok: true, sent: true }; // a bot filled the hidden field: pretend it worked
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const [byIp, byEmail] = await Promise.all([rateLimit(`quickstart-ip:${ip}`, 10, 3600), rateLimit(`quickstart-email:${email}`, 5, 3600)]);
    if (!byIp.ok || !byEmail.ok) return { ok: false, error: "Too many attempts. Wait a little and try again." };

    const next = exam && exam !== "ALL" ? `/student/mocks?exam=${exam.toLowerCase()}` : "/student/mocks";
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      // Already one of us: a login link to their inbox, never a sign-in on the spot.
      await signIn("resend", { email, redirectTo: next, redirect: false });
      return { ok: true, sent: true };
    }

    const user = await db.user.create({ data: { email, role: "STUDENT" } });
    await db.studentProfile.create({ data: { userId: user.id, examsAppearing: EXAMS[exam] ?? [] } });
    const meta = await requestMeta();
    await recordAcceptance({ userId: user.id, docs: REQUIRED_DOCS.STUDENT, source: "signup", ...meta });
    await audit({ actorId: user.id, action: "auth.signup", entity: "User", entityId: user.id, ip });
    await alertOwner({ title: `New student signed up: ${email}`, body: `${email} joined from the /start page${exam ? ` (${exam})` : ""} with just an email address.`, href: `/admin/students/${user.id}` });
    // Best effort: a mail problem must not stop someone getting their free mock.
    try { await sendEmail({ template: "verify_email", to: email, url: await createVerifyEmailLink(email) }); } catch (e) { console.error("quick start verify email", e); }
    (await cookies()).set(PIXEL_COOKIE, "reg", { maxAge: 60, path: "/", sameSite: "lax" });
    return { ok: true, go: await createLoginLink(email, next) };
  } catch (e) {
    console.error("quickStart", e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

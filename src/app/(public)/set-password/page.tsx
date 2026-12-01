import { AuthShell } from "@/components/fx/auth-shell";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { FirstPasswordForm } from "@/components/site/first-password-form";
import { roleHome } from "@/lib/roles";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Choose your password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SetPasswordPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/set-password");
  if (!user.mustChangePassword) redirect(roleHome(user.role));
  // Someone who signed up with just an email has no temporary password: this is step one of setting up their account, before the profile.
  const fromEmailLink = !user.passwordHash;
  return (
    <AuthShell max="max-w-[460px]">
      <Card className="rounded-[14px] p-7">
        <p className="type-eyebrow text-oxblood">{fromEmailLink ? "Step 1 of 2 · Account setup" : "First sign-in"}</p>
        <h1 className="mt-1.5 font-display text-[21px] font-bold leading-[1.25] text-ink">{fromEmailLink ? "Create your password" : "Choose your own password"}</h1>
        {fromEmailLink ? (
          <p className="mt-2 text-[13px] leading-[1.6] text-ink-muted">Your login link has been used, so it will not work again. Choose a password now and you can log in with your email and password any time. Your profile comes next (step 2), then your free mock.</p>
        ) : (
          <p className="mt-2 text-[13px] leading-[1.6] text-ink-muted">You signed in with a temporary password. Set a permanent one now to continue. The temporary one stops working as soon as you do, and you can change your password any time from your profile.</p>
        )}
        <FirstPasswordForm />
      </Card>
    </AuthShell>
  );
}

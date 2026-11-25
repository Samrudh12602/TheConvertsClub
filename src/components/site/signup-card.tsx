"use client";

import Link from "next/link";
import { useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { signupAction, type SignupState } from "@/app/(public)/signup/actions";
import { googleSignIn } from "@/app/(public)/login/actions";

export function SignupCard({ next, googleEnabled = false, heading = "Create your account", intro }: { next?: string; googleEnabled?: boolean; heading?: string; /** Replaces the line under the heading; pass an empty string to hide it. */ intro?: string }) {
  const [state, action, actionPending] = useActionState<SignupState, FormData>(signupAction, {});
  const [, startTransition] = useTransition();
  const pending = actionPending;
  return (
    <div className="rounded-[14px] border border-line bg-card p-7">
      <h1 className="font-display text-[21px] font-bold leading-[1.25] text-ink">{heading}</h1>
      {intro === undefined ? (
        <p className="mt-[7px] text-[13px] leading-[1.6] text-ink-faint">
          For students. Mentors join by invite or by applying — see{" "}
          <Link href="/become-a-mentor">Become a mentor</Link>.
        </p>
      ) : intro ? <p className="mt-[7px] text-[13px] leading-[1.6] text-ink-faint">{intro}</p> : null}
      {googleEnabled && (
        <>
          <form action={googleSignIn} className="mt-5">
            <input type="hidden" name="next" value={next ?? ""} />
            <Button type="submit" variant="secondary" size="lg" block className="rounded-[9px] text-[13px] font-semibold">Continue with Google</Button>
            <p className="mt-2 text-center text-[11.5px] leading-[1.5] text-ink-faint">You&apos;ll be asked to agree to our Terms, Privacy and Refund Policy, then add a few details about you.</p>
          </form>
          <div className="my-[18px] flex items-center gap-[11px]" role="separator" aria-label="or">
            <div className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-medium leading-none text-ink-faint">or sign up with email</span>
            <div className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      {/* Submitted through a transition rather than the form's `action` attribute: React resets a form after
          an action, which would wipe everything the person typed whenever there is a validation error. */}
      <form
        onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }}
        className="mt-5 flex flex-col gap-3"
        noValidate
      >
        <input type="hidden" name="next" value={next ?? ""} />
        <Field label="Full name" name="name" required autoComplete="name" placeholder="Your full name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters." />
        <Field label="Confirm password" name="confirmPassword" type="password" required autoComplete="new-password" />
        <label className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-ink-2">
          <input type="checkbox" name="acceptTerms" className="mt-0.5 size-4 flex-none" />
          <span>
            I am 18 or older and I agree to the <Link href="/terms" target="_blank">Terms of Use</Link>, <Link href="/privacy" target="_blank">Privacy Policy</Link> and <Link href="/refunds" target="_blank">Refund Policy</Link>.
          </span>
        </label>
        {state.error && (
          <p role="alert" className="text-xs text-oxblood">
            {state.error}
          </p>
        )}
        <Button type="submit" size="lg" block disabled={pending} className="mt-1 rounded-[9px] text-[13px]">
          {pending ? "Creating your account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-4 text-xs leading-[1.5] text-ink-faint">
        Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>Log in</Link>
      </p>
    </div>
  );
}

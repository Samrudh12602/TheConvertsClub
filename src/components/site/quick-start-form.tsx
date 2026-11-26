"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, MailCheck } from "lucide-react";
import { googleSignIn } from "@/app/(public)/login/actions";
import { quickStartAction } from "@/app/start/actions";
import { pixel } from "@/lib/meta-pixel";

/** One field, one big button: type your email and you are in your free mock. An existing account is sent a login link instead. */
export function QuickStartForm({ exam, googleEnabled }: { exam: string; googleEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // hidden trap field for bots
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0); // seconds before "send it again" is offered
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const [pending, start] = useTransition();
  const next = exam && exam !== "ALL" ? `/student/mocks?exam=${exam.toLowerCase()}` : "/student/mocks";

  const submit = () => {
    setError(null);
    start(async () => {
      const r = await quickStartAction({ email, exam, website });
      if (!r.ok) { setError(r.error); return; }
      if (r.created) pixel("CompleteRegistration", { content_name: "Student sign-up", status: true });
      setWait(30);
      setSent(true);
    });
  };

  if (sent) {
    return (
      <div role="status" className="rounded-3xl bg-card p-6 text-center shadow-pop">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-tint text-teal"><MailCheck className="size-7" aria-hidden /></span>
        <p className="mt-3 font-display text-[24px] font-bold leading-tight text-ink">Check your inbox</p>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-ink-muted">We sent a login link to <b className="break-all text-ink">{email}</b>. Tap it to open your free mock. You will set up your profile first, then your dashboard opens.</p>
        <p className="mt-3 text-[12.5px] leading-[1.6] text-ink-faint">The link works once and expires in 24 hours. Not there? Look in spam or promotions.</p>
        <button type="button" disabled={pending || wait > 0} onClick={submit} className="mt-4 min-h-11 rounded-xl border border-line-strong px-5 text-[13px] font-semibold text-ink hover:bg-surface disabled:opacity-50">{pending ? "Sending…" : wait > 0 ? `Send it again in ${wait}s` : "Send it again"}</button>
        {error && <p role="alert" className="mt-2 text-[13px] font-medium text-oxblood">{error}</p>}
        <p className="mt-3"><button type="button" onClick={() => { setSent(false); setError(null); }} className="text-[12.5px] font-semibold text-ink-muted underline">Use a different email</button></p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6">
      {googleEnabled && (
        <>
          <form action={googleSignIn}>
            <input type="hidden" name="next" value={next} />
            <button type="submit" className="min-h-14 w-full rounded-2xl border-2 border-line-strong bg-white px-4 text-[16px] font-semibold text-ink hover:bg-surface">Continue with Google</button>
          </form>
          <div className="my-4 flex items-center gap-3" role="separator" aria-label="or"><div className="h-px flex-1 bg-line" /><span className="text-[11.5px] font-medium text-ink-faint">or use your email</span><div className="h-px flex-1 bg-line" /></div>
        </>
      )}
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate className="relative">
        <label htmlFor="qs-email" className="sr-only">Email address</label>
        <input id="qs-email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-invalid={Boolean(error)}
          className="min-h-[60px] w-full rounded-2xl border-2 border-line-strong bg-white px-5 text-[18px] text-ink placeholder:text-ink-faint focus:border-oxblood focus:outline-none" />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        {error && <p role="alert" className="mt-2 text-[13px] font-medium text-oxblood">{error}</p>}
        <button type="submit" disabled={pending} data-track="start_quick_submit"
          className="group mt-3 inline-flex min-h-[68px] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 py-3 text-center font-display text-[#16130F] shadow-card ring-1 ring-gold-deep/30 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-70">
          <span className="flex items-center gap-2 whitespace-nowrap text-[24px] font-extrabold uppercase leading-none tracking-wide sm:text-[26px]">{pending ? "One moment…" : <>Take it free <ArrowRight className="size-6 transition group-hover:translate-x-1" aria-hidden /></>}</span>
          <span className="mt-1 text-[12.5px] font-medium normal-case tracking-normal text-[#16130F]/75">Opens your free mock right away</span>
        </button>
      </form>
      <p className="mt-3 text-center text-[11.5px] leading-[1.6] text-ink-faint">By continuing you agree to our <Link href="/terms" target="_blank">Terms of Use</Link>, <Link href="/privacy" target="_blank">Privacy Policy</Link> and <Link href="/refunds" target="_blank">Refund Policy</Link>, and confirm you are 18 or older.</p>
      <p className="mt-2 text-center text-[12.5px] text-ink-muted">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link></p>
    </div>
  );
}

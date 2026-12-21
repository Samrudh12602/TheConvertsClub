"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Envelope } from "@/components/fx/envelope";
import { googleSignIn } from "@/app/(public)/login/actions";
import { quickStartAction } from "@/app/start/actions";
import { CAT_ON, SNAP_ON } from "@/lib/cat";
import { suggestEmailFix } from "@/lib/email-check";
import { pixel } from "@/lib/meta-pixel";

type Src = { source?: string; campaign?: string; content?: string; fbclid?: boolean };
type Pick = "SNAP" | "XAT" | "ALL" | "CAT";
/** Only the exams on sale are offered. With XAT alone there is nothing to pick, so the choice is hidden and XAT is used. */
const PICKS: { id: Pick; label: string }[] = SNAP_ON || CAT_ON ? [...(SNAP_ON ? [{ id: "SNAP" as Pick, label: "SNAP" }] : []), { id: "XAT", label: "XAT" }, { id: "ALL", label: CAT_ON ? "All three" : "Both" }] : [{ id: "XAT", label: "XAT" }];
/** Where "Open your inbox" goes for the big mail providers. Anything else just gets the instruction. */
const INBOX: Record<string, { name: string; url: string }> = {
  "gmail.com": { name: "Gmail", url: "https://mail.google.com" }, "googlemail.com": { name: "Gmail", url: "https://mail.google.com" },
  "outlook.com": { name: "Outlook", url: "https://outlook.live.com/mail" }, "hotmail.com": { name: "Outlook", url: "https://outlook.live.com/mail" }, "live.com": { name: "Outlook", url: "https://outlook.live.com/mail" },
  "yahoo.com": { name: "Yahoo Mail", url: "https://mail.yahoo.com" }, "yahoo.in": { name: "Yahoo Mail", url: "https://mail.yahoo.com" }, "yahoo.co.in": { name: "Yahoo Mail", url: "https://mail.yahoo.com" },
};

/** One field, one big button: type your email and you are in your free mock. An existing account is sent a login link instead. */
export function QuickStartForm({ exam, googleEnabled, src }: { exam: string; googleEnabled: boolean; src?: Src }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // hidden trap field for bots
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [permanent, setPermanent] = useState(false); // the emailed link never expires (a new sign-up), else it lasts 24 hours
  const [wait, setWait] = useState(0); // seconds before "send it again" is offered
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const [pending, start] = useTransition();
  // The exam they are here for: from the ad's link if it said so, otherwise they pick (SNAP, XAT or both). It is saved on their profile.
  const [pick, setPick] = useState<Pick>(PICKS.length === 1 ? "XAT" : exam === "SNAP" || exam === "XAT" || exam === "CAT" ? exam : "ALL");
  const next = pick !== "ALL" ? `/student/mocks?exam=${pick.toLowerCase()}` : "/student/mocks";
  const fix = suggestEmailFix(email);
  const inbox = INBOX[email.trim().toLowerCase().split("@")[1] ?? ""];

  const submit = () => {
    setError(null);
    if (fix) { setError(`That address looks mistyped. Did you mean ${fix}?`); return; }
    start(async () => {
      const r = await quickStartAction({ email, exam: pick, website, src });
      if (!r.ok) { setError(r.error); return; }
      // The same event ids the server sends to Meta, so a sign-up the browser and the server both report is counted once.
      if (r.created) { pixel("Lead", { content_name: `Free mock: ${pick}` }, r.eventId ? `lead_${r.eventId}` : undefined); pixel("CompleteRegistration", { content_name: "Student sign-up", status: true }, r.eventId ? `reg_${r.eventId}` : undefined); }
      setPermanent(r.permanent);
      setWait(30);
      setSent(true);
    });
  };

  if (sent) {
    return (
      <div role="status" className="rounded-3xl bg-card p-6 text-center shadow-pop">
        <Envelope className="pt-6" />
        <p className="mt-5 font-display text-[24px] font-bold leading-tight text-ink">Check your inbox</p>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-ink-muted">We sent a login link to <b className="break-all text-ink">{email}</b>. Tap it to open your free mock. You will choose a password first, then set up your profile, and then your dashboard opens.</p>
        {inbox && <a href={inbox.url} target="_blank" rel="noopener noreferrer" data-track="start_open_inbox" className="mt-4 flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[16px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline hover:no-underline">Open {inbox.name}</a>}
        <p className="mt-3 rounded-xl bg-gold-tint px-3.5 py-2.5 text-[12.5px] leading-[1.55] text-ink">Tip: the mock runs on a full screen. Open the email on a <b>laptop or desktop</b> when you are ready to sit it. A phone is fine to look around.</p>
        <p className="mt-3 text-[12.5px] leading-[1.6] text-ink-faint">{permanent ? "The link works once and does not expire, so you can open it whenever you are ready." : "The link works once and expires in 24 hours."} Not there? Look in spam or promotions.</p>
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
        {PICKS.length > 1 && <fieldset className="mb-3">
          <legend className="mb-2 text-[12.5px] font-semibold text-ink-muted">Which exam are you taking?</legend>
          <div className="grid grid-cols-3 gap-2">
            {PICKS.map((o) => (
              <label key={o.id} className={`flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border-2 text-[15px] font-bold transition ${pick === o.id ? "border-oxblood bg-oxblood-tint text-oxblood" : "border-line-strong bg-white text-ink-muted hover:bg-surface"}`}>
                <input type="radio" name="qs-exam" value={o.id} checked={pick === o.id} onChange={() => setPick(o.id)} className="sr-only" />{o.label}
              </label>
            ))}
          </div>
        </fieldset>}
        <label htmlFor="qs-email" className="sr-only">Email address</label>
        <input id="qs-email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-invalid={Boolean(error)}
          className="min-h-[60px] w-full rounded-2xl border-2 border-line-strong bg-white px-5 text-[18px] text-ink placeholder:text-ink-faint focus:border-oxblood focus:outline-none" />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        {fix && <p className="mt-2 text-[13px] text-ink-muted">Did you mean <button type="button" onClick={() => { setEmail(fix); setError(null); }} className="font-bold text-oxblood underline">{fix}</button>?</p>}
        {error && !fix && <p role="alert" className="mt-2 text-[13px] font-medium text-oxblood">{error}</p>}
        <button type="submit" disabled={pending} data-track="start_quick_submit"
          className="group mt-3 inline-flex min-h-[68px] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 py-3 text-center font-display text-[#16130F] shadow-card ring-1 ring-gold-deep/30 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-70">
          <span className="flex items-center gap-2 whitespace-nowrap text-[24px] font-extrabold uppercase leading-none tracking-wide sm:text-[26px]">{pending ? "One moment…" : <>Take it free <ArrowRight className="size-6 transition group-hover:translate-x-1" aria-hidden /></>}</span>
          <span className="mt-1 text-[12.5px] font-medium normal-case tracking-normal text-[#16130F]/75">First mock free · login link by email</span>
        </button>
      </form>
      <p className="mt-3 text-center text-[11.5px] leading-[1.6] text-ink-faint">By continuing you agree to our <Link href="/terms" target="_blank">Terms of Use</Link>, <Link href="/privacy" target="_blank">Privacy Policy</Link> and <Link href="/refunds" target="_blank">Refund Policy</Link>, and confirm you are 18 or older.</p>
      <p className="mt-2 text-center text-[12.5px] text-ink-muted">Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link></p>
    </div>
  );
}

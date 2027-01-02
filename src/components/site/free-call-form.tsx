"use client";

import { useState } from "react";
import { Check, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { CALL_TIMES } from "@/lib/free-call";

const select = "min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink md:text-[13px]";

export function FreeCallForm({ defaultName = "", defaultEmail = "" }: { defaultName?: string; defaultEmail?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/free-call", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget).entries())) }).catch(() => null);
    const j = (await res?.json().catch(() => ({}))) as { error?: string } | undefined;
    setBusy(false);
    if (!res?.ok) return setError(j?.error ?? "Something went wrong. Please try again.");
    setDone(true);
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center py-8 text-center">
        <span className="flex size-16 animate-pop items-center justify-center rounded-full bg-teal text-white shadow-glow"><Check className="size-8" aria-hidden /></span>
        <h2 className="mt-5 font-display text-[24px] font-bold text-ink">Request received</h2>
        <p className="mt-2 max-w-[40ch] text-[14.5px] leading-[1.7] text-ink-muted">We&apos;ll call or WhatsApp you in the time you picked, usually within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Your name" name="name" required defaultValue={defaultName} autoComplete="name" />
        <Field label="Phone (WhatsApp)" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+91" />
        <Field label="Email" name="email" type="email" required defaultValue={defaultEmail} autoComplete="email" inputMode="email" />
        <div>
          <label htmlFor="call-time" className="type-label mb-1.5 block text-ink-faint">Best time (IST)</label>
          <select id="call-time" name="time" className={select} defaultValue={CALL_TIMES[2]}>{CALL_TIMES.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
      </div>
      <div>
        <label htmlFor="call-about" className="type-label mb-1.5 block text-ink-faint">What would you like to ask? (optional)</label>
        <textarea id="call-about" name="about" maxLength={500} rows={3} placeholder="e.g. I have SIBM Pune and GIM calls. Which should I prepare first?" className="w-full rounded-lg border border-line-strong bg-white p-3 text-base leading-[1.5] text-ink placeholder:text-ink-faint md:text-[13px]" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <Notice tone="oxblood" role="alert">{error}</Notice>}
      <Button type="submit" size="lg" disabled={busy} className="min-h-[54px] w-full rounded-xl"><PhoneCall className="size-4" aria-hidden />{busy ? "Sending…" : "Ask for my free call"}</Button>
      <p className="text-center text-[11.5px] leading-[1.5] text-ink-faint">We use your number only to make this call.</p>
    </form>
  );
}

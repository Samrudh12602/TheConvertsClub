"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Ticket } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { applyReferralAction } from "@/app/(public)/referral-actions";

/** "Have a mentor's code?" — the visitor enters it; only then do prices show the mentor price. */
export function ReferralBox({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const [open, setOpen] = useState(tone === "dark");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true); setErr(null);
    const r = await applyReferralAction(code);
    setBusy(false);
    if (r.ok) router.refresh(); else setErr(r.error);
  };

  if (tone === "dark") {
    return (
      <form onSubmit={apply} className="group relative mx-auto flex w-full max-w-[780px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-white/[0.1] to-white/[0.03] ring-1 ring-gold/40 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:flex-row sm:items-stretch">
        <span aria-hidden className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/10 blur-xl" />
        <div className="relative flex flex-1 items-center gap-4 px-5 py-4 sm:py-5">
          <span className="flex size-12 flex-none -rotate-6 items-center justify-center rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_26px_rgba(201,143,42,0.5)] transition group-hover:rotate-0"><Ticket className="size-6" aria-hidden /></span>
          <div className="min-w-0">
            <p className="font-display text-[17px] font-bold leading-tight text-surface">Got a mentor&apos;s code?</p>
            <p className="mt-0.5 text-[12.5px] leading-[1.45] text-dark-soft">Enter it and every price on this page drops to what you pay.</p>
          </div>
        </div>
        <span aria-hidden className="relative hidden w-px border-l-2 border-dashed border-white/25 sm:block"><span className="absolute -left-[9px] -top-[9px] size-4 rounded-full bg-night" /><span className="absolute -bottom-[9px] -left-[9px] size-4 rounded-full bg-night" /></span>
        <div className="relative flex flex-wrap items-center gap-2.5 border-t-2 border-dashed border-white/25 px-5 py-4 sm:border-t-0 sm:py-5">
          <input
            aria-label="Mentor referral code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ENTER CODE" autoCapitalize="characters" autoComplete="off" maxLength={16}
            className="min-h-12 w-full flex-1 rounded-xl border border-dashed border-gold/50 bg-black/30 px-3.5 text-base font-bold tracking-[0.14em] text-gold placeholder:font-semibold placeholder:tracking-[0.1em] placeholder:text-white/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 sm:w-[160px] sm:flex-none md:text-[14px]"
          />
          <button type="submit" disabled={busy} data-track="referral_apply" className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[14px] font-extrabold text-[#16130F] transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60">{busy ? "Checking…" : <>Apply <ArrowRight className="size-4" aria-hidden /></>}</button>
          {err && <p role="alert" className="w-full text-xs font-medium text-blush">{err}</p>}
        </div>
      </form>
    );
  }

  if (!open) return <button type="button" onClick={() => setOpen(true)} className="self-start text-[12.5px] font-semibold text-oxblood underline">Have a mentor&apos;s referral code?</button>;
  return (
    <form className={clsx("flex flex-wrap items-center gap-2")} onSubmit={apply}>
      <input
        aria-label="Mentor referral code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter code" autoCapitalize="characters" autoComplete="off" maxLength={16}
        className="min-h-10 w-[170px] rounded-lg border border-line-strong bg-white px-3 text-base font-medium tracking-[0.08em] text-ink placeholder:tracking-normal placeholder:text-ink-faint md:text-[13px]"
      />
      <Button type="submit" size="sm" variant="dark" disabled={busy}>{busy ? "Checking…" : "See my price"}</Button>
      {err && <p role="alert" className="w-full text-xs text-oxblood">{err}</p>}
    </form>
  );
}

"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, Ticket, X } from "lucide-react";
import { applyReferralAction } from "@/app/(public)/referral-actions";

export interface OfferInfo {
  name: string;
  href: string;
  /** Rupee amounts, already formatted by the server. */
  mrp: string | null;
  normal: string;
  launch: { price: string; left: number; limit: number } | null;
  mentor: string | null;
  /** Set once the visitor has entered a mentor's code. */
  code: { code: string; price: string } | null;
  save: string | null;
  /** What the buyer pays today with the best offer they can get right now. */
  pay: string;
}

function Row({ label, sub, value, strike, hot }: { label: string; sub?: React.ReactNode; value: string; strike?: boolean; hot?: boolean }) {
  return (
    <li className={`flex items-start justify-between gap-4 rounded-xl px-4 py-3.5 ring-1 ${hot ? "bg-gold/12 ring-gold/40" : "bg-white/[0.05] ring-white/10"}`}>
      <span className="min-w-0"><span className="block text-[13.5px] font-semibold text-surface">{label}</span>{sub && <span className="mt-1 block text-[12px] leading-[1.5] text-dark-soft">{sub}</span>}</span>
      <span className={`tnum flex-none font-display text-[19px] font-bold leading-none ${strike ? "text-dark-muted line-through" : hot ? "text-gold" : "text-surface"}`}>{value}</span>
    </li>
  );
}

/**
 * "Prices & offers" for one pack: a button that opens a popup with the normal price, the launch price and seats left, the price with a mentor's code
 * (with a box to enter it), what buying the sessions one by one would cost, and what you pay today. Keeps the cards themselves to one clean price.
 */
export function OfferDialog({ info }: { info: OfferInfo }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const close = () => ref.current?.close();
  // The popup is drawn on <body>, so the styles of the card it was opened from (the gold price text, the tilt) never reach it.
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dialog = (
      <dialog ref={ref} onClick={(e) => { if (e.target === ref.current) close(); }} aria-labelledby={`offer-${info.href}`} className="m-auto w-[min(94vw,480px)] rounded-3xl border-0 bg-transparent p-0 text-surface backdrop:bg-black/70 backdrop:backdrop-blur-sm">
        <div className="overflow-hidden rounded-3xl bg-[#14100c] shadow-[0_40px_120px_rgba(0,0,0,0.7)] ring-1 ring-gold/40">
          <div className="relative flex items-start justify-between gap-4 bg-gradient-to-br from-oxblood/60 to-transparent px-6 pb-4 pt-5">
            <div><p className="type-eyebrow text-gold">Prices &amp; offers</p><h3 id={`offer-${info.href}`} className="mt-1.5 font-display text-[22px] font-bold leading-tight text-surface">{info.name}</h3></div>
            <button type="button" onClick={close} aria-label="Close" className="flex size-9 flex-none items-center justify-center rounded-full bg-white/10 text-surface hover:bg-white/20"><X className="size-4" aria-hidden /></button>
          </div>
          <div className="px-6 pb-6">
            <ul className="flex flex-col gap-2.5">
              {info.mrp && <Row label="List price (MRP)" value={info.mrp} strike />}
              <Row label="Normal price" value={info.normal} strike={Boolean(info.launch)} />
              {info.launch && (
                <Row hot label="Launch price" value={info.launch.price} sub={<><span className="tnum font-semibold text-surface">{info.launch.left} of {info.launch.limit}</span> seats left. Once they are gone, the normal price applies.<span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-[#E3B35A] to-[#d98a93]" style={{ width: `${Math.max(6, Math.round((info.launch.left / info.launch.limit) * 100))}%` }} /></span></>} />
              )}
              {info.code ? (
                <Row hot label={`Your mentor code ${info.code.code}`} sub="Applied. This is what you pay with it." value={info.code.price} />
              ) : info.mentor ? (
                <li className="rounded-xl bg-white/[0.05] px-4 py-3.5 ring-1 ring-white/10">
                  <div className="flex items-start justify-between gap-4"><span><span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-surface"><Ticket className="size-4 text-gold" aria-hidden />With a mentor&apos;s code</span><span className="mt-1 block text-[12px] leading-[1.5] text-dark-soft">If a mentor gave you a code, enter it for this price.</span></span><span className="tnum flex-none font-display text-[19px] font-bold leading-none text-gold">{info.mentor}</span></div>
                  <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!code.trim()) return; setBusy(true); setErr(null); const r = await applyReferralAction(code); setBusy(false); if (r.ok) { router.refresh(); } else setErr(r.error); }}>
                    <input aria-label="Mentor referral code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ENTER CODE" autoCapitalize="characters" autoComplete="off" maxLength={16} className="min-h-11 min-w-0 flex-1 rounded-lg border border-dashed border-gold/50 bg-black/30 px-3 text-base font-bold tracking-[0.12em] text-gold placeholder:font-semibold placeholder:tracking-[0.08em] placeholder:text-white/35 md:text-[13px]" />
                    <button type="submit" disabled={busy} className="min-h-11 rounded-lg bg-gold/90 px-4 text-[13px] font-extrabold text-[#16130F] hover:bg-gold disabled:opacity-60">{busy ? "…" : "Apply"}</button>
                  </form>
                  {err && <p role="alert" className="mt-2 text-xs font-medium text-blush">{err}</p>}
                </li>
              ) : null}
              {info.save && <li className="rounded-xl bg-white/[0.05] px-4 py-3 text-[12.5px] leading-[1.5] text-dark-text ring-1 ring-white/10">{info.save}</li>}
            </ul>
            <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
              <div><p className="text-[11px] font-bold uppercase tracking-[0.1em] text-dark-muted">You pay today</p><p className="tnum mt-1 bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[32px] font-extrabold leading-none text-transparent">{info.pay}</p></div>
              <a href={info.href} data-track="offers_buy" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[15px] font-extrabold text-[#16130F] no-underline shadow-[0_12px_30px_rgba(201,143,42,0.4)] hover:no-underline hover:brightness-105">Get this pack<ArrowRight className="size-4" aria-hidden /></a>
            </div>
          </div>
        </div>
      </dialog>
  );
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} data-track="offers_open" className="mt-2.5 inline-flex items-center gap-0.5 text-[12.5px] font-semibold leading-none text-gold underline-offset-4 hover:underline">
        Prices &amp; offers<ChevronRight className="size-3.5" aria-hidden />
      </button>
      {mounted ? createPortal(dialog, document.body) : null}
    </>
  );
}

"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowRight, Check, Crown, Flame, Gift, Zap } from "lucide-react";
import { QuickStartForm } from "@/components/site/quick-start-form";
import { ButtonLink } from "@/components/ui/button";

export type StartExam = "SNAP" | "CAT" | "XAT" | "ALL";
/** A pack that can be bought straight from this page, with its price already worked out. */
export interface BuyOption { slug: string; label: string; mocks: string; price: string; was: string | null; seatsLeft: number | null; extra?: string; saving?: string | null }

const TILES: { key: StartExam; title: string; sub: string; facts: string }[] = [
  { key: "SNAP", title: "SNAP", sub: "60 questions · 60 min", facts: "1 free full mock" },
  { key: "CAT", title: "CAT", sub: "68 questions · 2 hours", facts: "1 free full mock" },
  { key: "XAT", title: "XAT", sub: "95 questions · 3 hours", facts: "1 free full mock" },
  { key: "ALL", title: "All 3 exams", sub: "SNAP + CAT + XAT", facts: "3 free full mocks" },
];

const BIG = "group relative inline-flex w-full min-h-[68px] flex-col items-center justify-center rounded-2xl px-6 py-3 text-center font-display transition active:scale-[0.99]";

/** Choose the exam (or all three), then one huge button each: take the free mock (sign up) or buy the pack right now. */
export function StartPicker({ initial, googleEnabled, buy }: { initial: StartExam | null; googleEnabled: boolean; buy: Partial<Record<StartExam, BuyOption[]>> }) {
  const [exam, setExam] = useState<StartExam | null>(initial);
  const [free, setFree] = useState(false);
  const packs = (exam ? buy[exam] : undefined) ?? [];
  const pack = packs[0];
  const name = exam === "ALL" ? "all three" : exam;
  const goFree = () => { setFree(true); requestAnimationFrame(() => document.getElementById("signup")?.scrollIntoView({ behavior: "smooth", block: "start" })); };

  return (
    <div>
      <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">Step 1</p>
      <h2 className="mt-1 text-center font-display text-[24px] font-bold leading-[1.15] text-ink sm:text-[28px]">Which exam are you preparing for?</h2>
      <div role="radiogroup" aria-label="Choose your exam" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TILES.map((t) => {
          const on = exam === t.key;
          const all = t.key === "ALL";
          return (
            <button key={t.key} type="button" role="radio" aria-checked={on} onClick={() => { setExam(t.key); setFree(false); }} data-track={`start_pick_${t.key.toLowerCase()}`}
              className={clsx("relative flex min-h-[132px] flex-col items-start justify-between overflow-hidden rounded-2xl border-2 p-4 text-left transition duration-200 hover:-translate-y-0.5",
                on ? "border-oxblood bg-gradient-to-br from-oxblood to-oxblood-deep text-white shadow-lift" : all ? "border-gold bg-gradient-to-br from-gold-tint to-white text-ink shadow-card hover:shadow-lift" : "border-line bg-card text-ink shadow-xs hover:border-oxblood-line hover:shadow-card")}>
              {all && <span className={clsx("absolute right-0 top-0 inline-flex items-center gap-1 rounded-bl-xl px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", on ? "bg-gold text-ink" : "bg-gold text-white")}><Crown className="size-3" aria-hidden />Best value</span>}
              <span className={clsx("flex size-6 items-center justify-center rounded-full border-2", on ? "border-white bg-white text-oxblood" : "border-line-strong")}>{on && <Check className="size-3.5" aria-hidden />}</span>
              <span>
                <span className={clsx("block font-display font-bold leading-none", all ? "text-[20px]" : "text-[30px]")}>{t.title}</span>
                <span className={clsx("mt-1.5 block text-[12px] leading-[1.4]", on ? "text-white/80" : "text-ink-muted")}>{t.sub}</span>
                <span className={clsx("mt-1 block text-[11.5px] font-semibold", on ? "text-[#E3B35A]" : "text-gold-deep")}>{t.facts}</span>
              </span>
            </button>
          );
        })}
      </div>

      {exam ? (
        <div className="mt-9">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">Step 2</p>
          <h2 className="mt-1 text-center font-display text-[24px] font-bold leading-[1.15] text-ink sm:text-[28px]">How do you want to start with {name}?</h2>

          <div className={clsx("mx-auto mt-6 grid gap-4", packs.length > 1 ? "max-w-[760px]" : "max-w-[640px]")}>
            {packs.length > 0 && (
              <div className={clsx("grid gap-4", packs.length > 1 && "sm:grid-cols-2")}>
                {packs.map((pk, i) => {
                  const best = packs.length > 1 && i === packs.length - 1;
                  return (
                    <div key={pk.slug} className={clsx("flex flex-col rounded-3xl border-2 p-5 shadow-lift sm:p-6", best ? "border-oxblood bg-gradient-to-b from-oxblood-tint to-white" : "border-oxblood-line bg-white")}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-[20px] font-bold text-ink">{pk.label}</p>
                        {best ? <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white"><Crown className="size-3.5" aria-hidden />Best value</span> : pk.seatsLeft ? <span className="inline-flex items-center gap-1.5 rounded-full bg-oxblood px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white"><Flame className="size-3.5" aria-hidden />Pre-CAT price</span> : null}
                      </div>
                      <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-muted">{pk.mocks}, each with full analysis and a worked solution for every question.{pk.extra ? ` ${pk.extra}` : ""}</p>
                      <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="font-display text-[44px] font-bold leading-none text-ink">{pk.price}</span>
                        {pk.was && <span className="text-[18px] text-ink-faint line-through">{pk.was}</span>}
                        {pk.saving && <span className="rounded-full bg-gold-tint px-2.5 py-1 text-[12px] font-bold text-gold-deep">Saves you {pk.saving}</span>}
                      </p>
                      <p className="mt-2 flex-1 text-[13px] font-semibold text-oxblood">{pk.seatsLeft ? `Only ${pk.seatsLeft} pre-CAT seat${pk.seatsLeft === 1 ? "" : "s"} left. Buy before CAT to get this price.` : <span className="font-normal text-ink-faint">Pay once. No subscription.</span>}</p>
                      <ButtonLink href={`/checkout?product=${pk.slug}`} data-track={`start_buy_${pk.slug}`}
                        className={clsx(BIG, "mt-5 bg-gradient-to-b from-oxblood-hover to-oxblood-deep text-white shadow-glow ring-1 ring-oxblood-deep hover:no-underline hover:brightness-110")}>
                        <span className="flex items-center gap-2 whitespace-nowrap text-[24px] font-extrabold uppercase leading-none tracking-wide sm:text-[26px]"><Zap className="size-6" aria-hidden />Buy now <ArrowRight className="size-6 transition group-hover:translate-x-1" aria-hidden /></span>
                        <span className="mt-1 text-[12.5px] font-medium normal-case tracking-normal text-white/85">{pk.price} · pay once · instant access</span>
                      </ButtonLink>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-gold-tint text-gold-deep"><Gift className="size-5" aria-hidden /></span>
                <div>
                  <p className="font-display text-[20px] font-bold leading-tight text-ink">Not sure yet? Try it free.</p>
                  <p className="text-[13px] leading-[1.5] text-ink-muted">{exam === "ALL" ? "A full test mock for each exam" : `One full ${exam} test mock`}, with your analysis and solutions. Free account, no card.</p>
                </div>
              </div>
              <button type="button" onClick={goFree} data-track={`start_free_${exam.toLowerCase()}`}
                className={clsx(BIG, "mt-4 cursor-pointer bg-gradient-to-b from-[#E3B35A] to-gold text-ink shadow-card ring-1 ring-gold-deep/30 hover:brightness-105")}>
                <span className="flex items-center gap-2 whitespace-nowrap text-[24px] font-extrabold uppercase leading-none tracking-wide sm:text-[26px]">Take it free <ArrowRight className="size-6 transition group-hover:translate-x-1" aria-hidden /></span>
                <span className="mt-1 text-[12.5px] font-medium normal-case tracking-normal text-ink/75">Takes under a minute · no card</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center text-[13.5px] text-ink-muted">Pick an exam above to see your options.</p>
      )}

      {exam && free && (
        <div className="mx-auto mt-9 max-w-[460px]" id="signup">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">Your free {name} {exam === "ALL" ? "mocks" : "mock"}</p>
          <h2 className="mt-1 text-center font-display text-[24px] font-bold leading-[1.15] text-ink">Where should we send it?</h2>
          <p className="mt-1.5 text-center text-[13.5px] text-ink-muted">Just your email. No password, no card.</p>
          <div className="mt-4"><QuickStartForm exam={exam} googleEnabled={googleEnabled} /></div>
        </div>
      )}

      {exam && pack && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-lift backdrop-blur sm:hidden">
          <div className="mx-auto flex max-w-[480px] items-stretch gap-2.5">
            <button type="button" onClick={goFree} className="flex-1 rounded-xl bg-gradient-to-b from-[#E3B35A] to-gold px-3 py-3 font-display text-[15px] font-extrabold uppercase tracking-wide text-ink">Take free</button>
            <ButtonLink href={`/checkout?product=${pack.slug}`} data-track={`start_sticky_buy_${pack.slug}`} className="flex-[1.4] rounded-xl bg-gradient-to-b from-oxblood-hover to-oxblood-deep px-3 py-3 text-center font-display text-[15px] font-extrabold uppercase tracking-wide text-white no-underline hover:no-underline">Buy now · {pack.price}</ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, Gift, ShoppingBag } from "lucide-react";
import { SignupCard } from "@/components/site/signup-card";
import { ButtonLink } from "@/components/ui/button";

export type StartExam = "SNAP" | "CAT" | "XAT";
/** A pack that can be bought straight from this page, with its price already worked out. */
export interface BuyOption { slug: string; label: string; mocks: string; price: string; was: string | null; seatsLeft: number | null; extra?: string }
const EXAMS: { key: StartExam; facts: string[] }[] = [
  { key: "SNAP", facts: ["60 questions", "60 minutes"] },
  { key: "CAT", facts: ["68 questions", "2 hours, 3 timed sections"] },
  { key: "XAT", facts: ["95 questions", "3 hours, with Decision Making"] },
];

/** Steps of the ad landing page: choose the exam, then either take the free mock (sign up) or buy the pack right away. */
export function StartPicker({ initial, googleEnabled, buy, bundle }: { initial: StartExam | null; googleEnabled: boolean; buy: Partial<Record<StartExam, BuyOption>>; bundle: (BuyOption & { saving: string | null }) | null }) {
  const [exam, setExam] = useState<StartExam | null>(initial);
  const [free, setFree] = useState(false);
  const pack = exam ? buy[exam] : undefined;
  return (
    <div>
      <p className="type-eyebrow text-oxblood">Step 1</p>
      <h2 className="mt-1 font-display text-[22px] font-bold leading-[1.2] text-ink">Which exam are you preparing for?</h2>
      <div role="radiogroup" aria-label="Choose your exam" className="mt-4 grid gap-3 sm:grid-cols-3">
        {EXAMS.map((e) => {
          const on = exam === e.key;
          return (
            <button key={e.key} type="button" role="radio" aria-checked={on} onClick={() => { setExam(e.key); setFree(false); }} data-track={`start_pick_${e.key.toLowerCase()}`}
              className={clsx("relative rounded-2xl border-2 p-4 text-left transition", on ? "border-oxblood bg-oxblood-tint shadow-card" : "border-line bg-card hover:border-oxblood-line")}>
              <span className="flex items-center justify-between">
                <span className="font-display text-[26px] font-bold leading-none text-ink">{e.key}</span>
                <span className={clsx("flex size-6 items-center justify-center rounded-full border-2", on ? "border-oxblood bg-oxblood text-white" : "border-line-strong")}>{on && <Check className="size-3.5" aria-hidden />}</span>
              </span>
              <span className="mt-2 block text-[12.5px] leading-[1.5] text-ink-muted">{e.facts.join(" · ")}</span>
            </button>
          );
        })}
      </div>

      {exam && (
        <div className="mt-8">
          <p className="type-eyebrow text-oxblood">Step 2</p>
          <h2 className="mt-1 font-display text-[22px] font-bold leading-[1.2] text-ink">How do you want to start with {exam}?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col rounded-2xl border border-line bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gold-tint text-gold-deep"><Gift className="size-5" aria-hidden /></span>
              <p className="mt-3 font-display text-[19px] font-bold text-ink">Try one free</p>
              <p className="mt-1 flex-1 text-[13px] leading-[1.55] text-ink-muted">One full {exam} test mock with your analysis and solutions. Needs a free account. No card.</p>
              <button type="button" onClick={() => { setFree(true); requestAnimationFrame(() => document.getElementById("signup")?.scrollIntoView({ behavior: "smooth", block: "start" })); }} data-track={`start_free_${exam.toLowerCase()}`}
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-oxblood bg-white px-5 text-[13px] font-semibold text-oxblood transition hover:bg-oxblood-tint">Take it free <ArrowRight className="size-4" aria-hidden /></button>
            </div>
            {pack && (
              <div className="relative order-first flex flex-col rounded-2xl border-2 border-oxblood bg-oxblood-tint/40 p-5 shadow-card sm:order-none">
                <span className="absolute -top-3 left-5 rounded-full bg-oxblood px-3 py-1 text-[10.5px] font-bold uppercase tracking-wide text-white">{pack.seatsLeft ? "Pre-CAT price" : "Best for practice"}</span>
                <span className="flex size-10 items-center justify-center rounded-xl bg-oxblood text-white"><ShoppingBag className="size-5" aria-hidden /></span>
                <p className="mt-3 font-display text-[19px] font-bold text-ink">{pack.label}</p>
                <p className="mt-1 text-[13px] leading-[1.55] text-ink-muted">{pack.mocks}, each with full analysis and worked solutions.{pack.extra ? ` ${pack.extra}` : ""}</p>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-[30px] font-bold leading-none text-ink">{pack.price}</span>
                  {pack.was && <span className="text-[14px] text-ink-faint line-through">{pack.was}</span>}
                </p>
                {pack.seatsLeft ? <p className="mt-1 text-[12px] font-semibold text-oxblood">Only {pack.seatsLeft} pre-CAT seat{pack.seatsLeft === 1 ? "" : "s"} left. Buy before CAT to get it.</p> : <p className="mt-1 text-[12px] text-ink-faint">Pay once. No subscription.</p>}
                <ButtonLink href={`/checkout?product=${pack.slug}`} size="lg" className="mt-4 w-full rounded-lg" data-track={`start_buy_${pack.slug}`}>Buy now <ArrowRight className="size-4" aria-hidden /></ButtonLink>
              </div>
            )}
          </div>
          {bundle && (
            <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-[13px] leading-[1.55] text-ink-2">
              Sitting more than one exam? <b>{bundle.label}</b> ({bundle.mocks}) is <b>{bundle.price}</b>{bundle.saving ? <>, which <b>saves you {bundle.saving}</b> against buying them separately</> : null}.{" "}
              <Link href={`/checkout?product=${bundle.slug}`} className="font-semibold" data-track={`start_buy_${bundle.slug}`}>Get all three</Link>
            </p>
          )}
        </div>
      )}

      {exam && free && (
        <div className="mt-8" id="signup">
          <p className="type-eyebrow text-oxblood">Your free {exam} mock</p>
          <h2 className="mt-1 font-display text-[22px] font-bold leading-[1.2] text-ink">Create your free account</h2>
          <p className="mt-1.5 text-[13px] text-ink-muted">No card. No payment. It takes under a minute.</p>
          <div className="mt-4"><SignupCard next={`/student/mocks?exam=${exam.toLowerCase()}`} googleEnabled={googleEnabled} heading="Your details" intro="" /></div>
        </div>
      )}
    </div>
  );
}

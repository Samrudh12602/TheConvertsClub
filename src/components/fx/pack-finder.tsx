"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";

export interface FinderChoice { slug: string; name: string; href: string; price: React.ReactNode; priceText: string; blurb: string }

type Opt = { v: string; t: string; sub?: string };

/** Step 1: which calls or colleges. Pick any number. */
const COLLEGES: Opt[] = [
  { v: "blacki", t: "IIMs: B, L, A, C, K, I", sub: "Bangalore, Lucknow, Ahmedabad, Calcutta, Kozhikode, Indore" },
  { v: "iimcap", t: "Other IIMs (CAP)" },
  { v: "gim", t: "GIM Goa" },
  { v: "spjimr", t: "SPJIMR" },
  { v: "xlri", t: "XLRI" },
  { v: "xim", t: "XIM" },
  { v: "imt", t: "IMT Ghaziabad" },
  { v: "tapmi", t: "TAPMI" },
  { v: "glim", t: "GLIM" },
  { v: "tier2", t: "Other Tier 2 colleges" },
  { v: "expecting", t: "Expecting calls, none yet" },
];
/** Step 2: what they need. Pick any number. */
const NEEDS: Opt[] = [
  { v: "week", t: "A call within a week" },
  { v: "pi", t: "Lots of mock interviews" },
  { v: "gd", t: "Group discussions" },
  { v: "written", t: "WAT and SOP" },
  { v: "workex", t: "I have work experience" },
  { v: "fresher", t: "I am a fresher" },
  { v: "xat", t: "XAT mocks and interviews together" },
  { v: "starter", t: "A bit of everything" },
];

const COLLEGE_PACK: Record<string, string> = { gim: "gim-achievers-pack", spjimr: "spjimr-interview-pack", xlri: "xlri-interview-pack", xim: "xim-interview-pack", imt: "imt-interview-pack", tapmi: "tapmi-interview-pack", glim: "glim-interview-pack" };
const NEED_PACK: [string, string][] = [["week", "interview-sprint"], ["xat", "score-to-call"], ["workex", "workex-kit"], ["fresher", "fresher-kit"], ["pi", "pi-power-pack"], ["gd", "gd-sprint"], ["written", "written-round-kit"], ["starter", "interview-starter"]];

/** The best pack for what was picked, then up to two others worth a look. A pack that is not on sale is skipped. */
export function recommend(colleges: string[], needs: string[], has: (slug: string) => boolean): { primary: string | null; also: string[] } {
  const picked = colleges.map((c) => COLLEGE_PACK[c]).filter(Boolean);
  const needPacks = NEED_PACK.filter(([k]) => needs.includes(k)).map(([, s]) => s);
  const iim = colleges.includes("blacki") || colleges.includes("iimcap");
  const order: string[] = [];
  if (iim) order.push("call-convert-plus");
  if (picked.length >= 2) order.push("six-rounds-pack");
  else if (picked.length === 1) order.push(picked[0]);
  order.push(...needPacks);
  if (needs.includes("pi") && !order.includes("six-rounds-pack")) order.push("six-rounds-pack");
  order.push("interview-starter", "call-convert");
  if (picked.length >= 2) order.push(...picked);
  const list = [...new Set(order)].filter(has);
  return { primary: list[0] ?? null, also: list.slice(1, 3) };
}

function Chips({ opts, picked, toggle }: { opts: Opt[]; picked: string[]; toggle: (v: string) => void }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {opts.map((o) => {
        const on = picked.includes(o.v);
        return (
          <li key={o.v}>
            <button type="button" aria-pressed={on} onClick={() => toggle(o.v)} data-track="packfinder_pick" title={o.sub} className={clsx("flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-semibold leading-tight transition active:scale-[0.97]", on ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_8px_22px_rgba(201,143,42,0.35)]" : "bg-white/[0.07] text-surface ring-1 ring-white/15 hover:bg-white/12 hover:ring-gold/50")}>
              {on && <Check className="size-4 flex-none" aria-hidden />}{o.t}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * "Which package is for me?" Two quick steps, tap as many as apply: the colleges or calls you are aiming for (IIMs, XLRI, GIM, Tier 2 and more), then what
 * you need. Then one pack to start with and two others worth a look, each with its real price. Prices are drawn on the server and passed in.
 */
export function PackFinder({ choices }: { choices: Record<string, FinderChoice> }) {
  const [step, setStep] = useState(0);
  const [colleges, setColleges] = useState<string[]>([]);
  const [needs, setNeeds] = useState<string[]>([]);
  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set((list) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]));
  const rec = step === 2 ? recommend(colleges, needs, (s) => Boolean(choices[s])) : null;
  const primary = rec?.primary ? choices[rec.primary] : choices["mock-pi"] ?? Object.values(choices)[0];
  const reset = () => { setStep(0); setColleges([]); setNeeds([]); };

  return (
    <div className="beam glass-dark relative overflow-hidden rounded-3xl text-surface ring-1 ring-gold/30">
      <span aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-oxblood/70 to-oxblood-deep/40 px-5 py-3.5">
        <span className="flex items-center gap-2 text-[12.5px] font-bold text-white"><Sparkles className="size-4 text-gold" aria-hidden />Find my pack</span>
        <span className="flex gap-1.5" aria-label={step < 2 ? `Step ${step + 1} of 2` : "Your answer"}>{[0, 1, 2].map((k) => <span key={k} className={clsx("h-1.5 w-7 rounded-full transition-colors duration-500", k <= step ? "bg-gold" : "bg-white/20")} />)}</span>
      </div>

      {step === 0 && (
        <div key="s0" className="relative animate-fade-up p-5 sm:p-6">
          <p className="font-display text-[22px] font-bold leading-tight">Which calls or colleges are you aiming for?</p>
          <p className="mt-1 text-[12.5px] text-dark-soft">Tap all that apply.</p>
          <Chips opts={COLLEGES} picked={colleges} toggle={toggle(setColleges)} />
          <div className="mt-6 flex items-center justify-between gap-3">
            <button type="button" onClick={() => { setColleges(["expecting"]); setStep(1); }} className="text-[12.5px] font-semibold text-dark-soft underline underline-offset-4 hover:text-surface">Skip this</button>
            <button type="button" disabled={colleges.length === 0} onClick={() => setStep(1)} data-track="packfinder_next" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[15px] font-extrabold text-[#16130F] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40">Next<ArrowRight className="size-4" aria-hidden /></button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div key="s1" className="relative animate-fade-up p-5 sm:p-6">
          <p className="font-display text-[22px] font-bold leading-tight">What do you need most?</p>
          <p className="mt-1 text-[12.5px] text-dark-soft">Tap all that apply.</p>
          <Chips opts={NEEDS} picked={needs} toggle={toggle(setNeeds)} />
          <div className="mt-6 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setStep(0)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-dark-text hover:bg-white/10"><ArrowLeft className="size-4" aria-hidden />Back</button>
            <button type="button" onClick={() => setStep(2)} data-track="packfinder_result" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[15px] font-extrabold text-[#16130F] transition hover:brightness-105">Show my pack<ArrowRight className="size-4" aria-hidden /></button>
          </div>
        </div>
      )}

      {step === 2 && primary && (
        <div key="s2" className="relative animate-fade-up p-5 sm:p-6">
          <p className="type-eyebrow text-gold">Start with</p>
          <p className="mt-2 font-display text-[28px] font-bold leading-tight">{primary.name}</p>
          <div className="mt-4 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/12">{primary.price}</div>
          <p className="mt-4 text-[13.5px] leading-[1.65] text-dark-body">{primary.blurb}</p>
          <Link href={primary.href} data-track={`packfinder_buy_${primary.slug}`} className="mt-5 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[16px] font-extrabold text-[#16130F] no-underline shadow-[0_14px_36px_rgba(201,143,42,0.45)] hover:no-underline hover:brightness-105">Get {primary.name}<ArrowRight className="size-4" aria-hidden /></Link>
          {rec && rec.also.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-dark-muted">Also worth a look</p>
              <ul className="mt-2 flex flex-col gap-2">
                {rec.also.map((s) => choices[s] && (
                  <li key={s}><Link href={choices[s].href} data-track={`packfinder_also_${s}`} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] px-4 py-3 text-[13.5px] font-semibold text-surface no-underline ring-1 ring-white/10 hover:bg-white/10 hover:no-underline"><span>{choices[s].name}</span><span className="tnum flex items-center gap-2 text-gold">{choices[s].priceText}<ArrowRight className="size-4" aria-hidden /></span></Link></li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" onClick={reset} className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-dark-text hover:bg-white/10"><RotateCcw className="size-3.5" aria-hidden />Start again</button>
        </div>
      )}
    </div>
  );
}

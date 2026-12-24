"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";

export interface FinderChoice { slug: string; name: string; href: string; price: React.ReactNode; blurb: string }

type Q = { id: string; q: string; opts: { t: string; v: string }[] };
const Q1: Q = { id: "where", q: "What is coming up for you?", opts: [
  { t: "An interview call from GIM", v: "gim" },
  { t: "An interview call from GLIM", v: "glim" },
  { t: "An interview call from SPJIMR", v: "spjimr" },
  { t: "An interview call from XLRI", v: "xlri" },
  { t: "An interview call from XIM", v: "xim" },
  { t: "An interview call from IMT Ghaziabad", v: "imt" },
  { t: "An interview call from TAPMI", v: "tapmi" },
  { t: "I am sitting XAT and want mocks and interview prep", v: "xat" },
  { t: "An interview within a week", v: "week" },
  { t: "Other calls, or none yet", v: "other" },
] };
const Q2: Q = { id: "need", q: "What do you need the most?", opts: [
  { t: "Mock interviews (PI practice)", v: "pi" },
  { t: "Group discussions", v: "gd" },
  { t: "The written part: WAT and SOP", v: "written" },
  { t: "I have work experience and need to tell my story", v: "workex" },
  { t: "I am a fresher or final-year student", v: "fresher" },
  { t: "A bit of everything, to start", v: "starter" },
  { t: "Lots of mock interviews, six or more", v: "many" },
  { t: "The whole season, every round", v: "full" },
] };
const Q3: Q = { id: "panel", q: "Do you want a Panel PI, with three interviewers at once?", opts: [
  { t: "Yes, I want the closest thing to the real panel", v: "yes" },
  { t: "No, the standard mock interviews are enough", v: "no" },
] };

const DIRECT: Record<string, string> = { gim: "gim-achievers-pack", glim: "glim-interview-pack", spjimr: "spjimr-interview-pack", xlri: "xlri-interview-pack", xim: "xim-interview-pack", imt: "imt-interview-pack", tapmi: "tapmi-interview-pack", xat: "score-to-call", week: "interview-sprint" };
const BY_NEED: Record<string, string> = { pi: "pi-power-pack", gd: "gd-sprint", written: "written-round-kit", workex: "workex-kit", fresher: "fresher-kit", starter: "interview-starter", many: "six-rounds-pack" };

/**
 * "Which package is for me?" Two or three short questions, then one recommendation with its real price and the button to buy it. Someone with a
 * call from one of the colleges, an XAT score to lift (or an interview within a week) goes straight to that pack; anyone else is asked what they need most. Prices are drawn on the
 * server and passed in. If a pack is not on sale the answer falls back to a single mock interview.
 */
export function PackFinder({ choices }: { choices: Record<string, FinderChoice> }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const path: Q[] = (() => {
    const p: Q[] = [Q1];
    if (answers[0] && DIRECT[answers[0]]) return p;
    if (answers.length >= 1) p.push(Q2);
    if (answers[1] === "full") p.push(Q3);
    return p;
  })();
  const done = answers.length >= path.length && answers.length > 0;
  const q = path[answers.length] ?? null;

  const slug = (() => {
    const [where, amount, panel] = answers;
    if (DIRECT[where]) return DIRECT[where];
    if (BY_NEED[amount]) return BY_NEED[amount];
    return panel === "yes" ? "call-convert-plus" : "call-convert";
  })();
  const rec = choices[slug] ?? choices["mock-pi"] ?? Object.values(choices)[0];
  const total = Math.max(path.length, 2);
  const step = answers.length;

  return (
    <div className="beam glass-dark relative overflow-hidden rounded-3xl text-surface ring-1 ring-gold/30">
      <span aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-oxblood/70 to-oxblood-deep/40 px-5 py-3.5">
        <span className="flex items-center gap-2 text-[12.5px] font-bold text-white"><Sparkles className="size-4 text-gold" aria-hidden />Which package is for me?</span>
        <span className="tnum rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold leading-none text-white/85">{done ? "Your answer" : `${step + 1} of ${total}`}</span>
      </div>
      {!done && q ? (
        <div key={q.id} className="relative animate-fade-up p-5 sm:p-6">
          <p className="font-display text-[23px] font-bold leading-tight text-surface">{q.q}</p>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {q.opts.map((o) => (
              <li key={o.v}><button type="button" onClick={() => setAnswers([...answers, o.v])} data-track="packfinder_answer" className="group flex min-h-[58px] w-full items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-4 py-3 text-left text-[13.5px] font-semibold leading-[1.35] text-surface ring-1 ring-white/12 transition hover:-translate-y-0.5 hover:bg-gold/12 hover:ring-gold/60 active:scale-[0.99]">{o.t}<ArrowRight className="size-4 flex-none text-gold opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden /></button></li>
            ))}
          </ul>
        </div>
      ) : rec ? (
        <div className="relative animate-fade-up p-5 sm:p-6">
          <p className="type-eyebrow text-gold">We suggest</p>
          <p className="mt-2 font-display text-[30px] font-bold leading-tight text-surface">{rec.name}</p>
          <div className="mt-4 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/12">{rec.price}</div>
          <p className="mt-4 text-[14px] leading-[1.65] text-dark-body">{rec.blurb}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={rec.href} data-track={`packfinder_buy_${rec.slug}`} className="inline-flex min-h-[54px] items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[16px] font-extrabold text-[#16130F] no-underline shadow-[0_14px_36px_rgba(201,143,42,0.45)] hover:no-underline hover:brightness-105">Get {rec.name}<ArrowRight className="size-4" aria-hidden /></Link>
            <button type="button" onClick={() => setAnswers([])} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-dark-text hover:bg-white/10"><RotateCcw className="size-3.5" aria-hidden />Start again</button>
          </div>
        </div>
      ) : null}
      <div className="relative flex gap-1 bg-black/25 p-1.5">{Array.from({ length: total }).map((_, k) => <span key={k} className={clsx("h-1.5 flex-1 rounded-full transition-colors duration-500", k < step || done ? "bg-teal" : k === step ? "bg-gold" : "bg-white/12")} />)}</div>
    </div>
  );
}

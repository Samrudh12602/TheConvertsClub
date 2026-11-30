"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, RotateCcw } from "lucide-react";

type Pick = "guide" | "strategy" | "both";
const QS: { q: string; opts: { t: string; to: Pick }[] }[] = [
  { q: "Where are you right now?", opts: [{ t: "Just starting. I'm not sure which exam to aim for.", to: "guide" }, { t: "I know my exam. I need a plan for the weeks left.", to: "strategy" }, { t: "I have mock scores and want them read honestly.", to: "both" }] },
  { q: "What do you most want from the call?", opts: [{ t: "A clear read on where I stand and what to do next.", to: "guide" }, { t: "A full plan: attempt strategy, a college shortlist, what to do after results.", to: "strategy" }, { t: "Answers to specific questions (work experience, gaps, forms).", to: "guide" }] },
  { q: "How much time do you want?", opts: [{ t: "Quick and to the point. Half an hour.", to: "guide" }, { t: "A proper deep dive. Three quarters of an hour.", to: "strategy" }, { t: "I'm not sure.", to: "both" }] },
];

export interface CallChoice { name: string; minutes: number; href: string; track: string; price: React.ReactNode; blurb: string }

/**
 * "Which call is for me?" Three short questions, then one recommendation with the button to book it. A tie goes to the shorter, cheaper call
 * ("start here; you can add a strategy call later"), which is the honest answer. The prices are drawn on the server.
 */
export function CallQuiz({ guide, strategy }: { guide: CallChoice; strategy: CallChoice }) {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Pick[]>([]);
  const done = step >= QS.length;
  const g = picks.filter((p) => p === "guide").length, s = picks.filter((p) => p === "strategy").length;
  const rec = s > g ? strategy : guide;
  const why = s > g ? "You want a full plan and you have the time for it. The strategy call goes through your attempt strategy, a shortlist and what to do after results." : s === g && s > 0 ? "Your answers sit between the two, so start with the shorter call: you get an honest read and a next step, and you can add a strategy call later." : "You want a clear read and a next step without a long session. The guidance call is built for exactly that.";
  const answer = (to: Pick) => { setPicks([...picks, to]); setStep(step + 1); };
  const restart = () => { setStep(0); setPicks([]); };
  return (
    <div className="overflow-hidden rounded-3xl bg-surface text-ink shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
      <div className="flex items-center justify-between bg-oxblood-deep px-5 py-3"><span className="text-[12px] font-bold text-white">Which call is for me?</span><span className="tnum text-[11px] font-bold text-white/80">{done ? "Your answer" : `Question ${step + 1} of ${QS.length}`}</span></div>
      {!done ? (
        <div key={step} className="animate-fade-up p-5 sm:p-6">
          <p className="font-display text-[22px] font-bold leading-tight">{QS[step].q}</p>
          <ul className="mt-5 grid gap-2.5">
            {QS[step].opts.map((o) => (
              <li key={o.t}><button type="button" onClick={() => answer(o.to)} data-track="guidance_quiz_answer" className="flex min-h-[56px] w-full items-center rounded-xl border-2 border-line bg-white px-4 py-3 text-left text-[14.5px] font-medium text-ink transition hover:-translate-y-px hover:border-oxblood hover:bg-oxblood-tint hover:shadow-card active:scale-[0.99]">{o.t}</button></li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="animate-fade-up p-5 sm:p-6">
          <p className="type-eyebrow text-oxblood">We suggest</p>
          <p className="mt-2 font-display text-[28px] font-bold leading-tight">{rec.name}</p>
          <p className="mt-1 text-[13px] font-semibold text-teal">{rec.minutes} minutes · one-to-one on Zoom</p>
          <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-line">{rec.price}</div>
          <p className="mt-4 text-[14px] leading-[1.65] text-ink-2">{why}</p>
          <p className="mt-2 text-[12.5px] leading-[1.6] text-ink-muted">{rec.blurb}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={rec.href} data-track={rec.track} className="inline-flex min-h-[54px] items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[16px] font-extrabold text-[#16130F] no-underline shadow-card hover:no-underline hover:brightness-105">Book the {rec.name.toLowerCase()}<ArrowRight className="size-4" aria-hidden /></Link>
            <button type="button" onClick={restart} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-ink-2 hover:bg-line-soft"><RotateCcw className="size-3.5" aria-hidden />Start again</button>
          </div>
        </div>
      )}
      <div className="flex gap-1 bg-line-soft p-1.5">{QS.map((q, k) => <span key={q.q} className={clsx("h-1.5 flex-1 rounded-full transition-colors duration-500", k < step || done ? "bg-teal" : k === step ? "bg-oxblood" : "bg-line")} />)}</div>
    </div>
  );
}

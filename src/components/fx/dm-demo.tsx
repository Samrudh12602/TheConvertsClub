"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, RotateCcw, X } from "lucide-react";

/** An original Decision Making case, written for this page. It is not from any paper. */
const CASE = {
  title: "The courier and the price rise",
  text: "You run operations for a regional courier firm. In one small town, a single delivery partner carries 30% of your parcels and holds the only local licence this year. Six weeks before the contract ends, the partner asks for a 20% rate rise, saying fuel costs have gone up. You have no proof either way. What is the best course of action?",
  options: [
    { t: "Accept the 20% rise at once, so service is never interrupted.", why: "It protects service, but it rewards pressure without checking the claim, and it sets a price you cannot easily bring down.", best: false },
    { t: "Refuse, and tell the partner you will switch at the end of the contract.", why: "It is firm, but there is no other licensed partner this year. You would be risking 30% of the town's parcels to make a point.", best: false },
    { t: "Ask for a cost breakdown, offer a smaller increase linked to fuel prices, and start onboarding a second licensed partner as a back-up.", why: "It tests the claim, offers a fair way to share the risk, and cuts your dependence on one partner, without gambling with service.", best: true },
    { t: "Pass the 20% rise straight on to customers in that town.", why: "It moves the cost to customers before anyone has checked that the cost is real, and may lose you those customers.", best: false },
    { t: "Pull out of the town until fuel prices settle.", why: "It gives up customers and revenue over a negotiation you could have handled.", best: false },
  ],
} as const;

/**
 * One Decision Making case you can answer: pick an option and every option is explained, with the best one marked. It is a taste of what the
 * mocks do after each case (why the best option wins and why each of the others falls short).
 */
export function DmDemo() {
  const [pick, setPick] = useState<number | null>(null);
  const done = pick !== null;
  const right = done && CASE.options[pick].best;
  return (
    <div className="overflow-hidden rounded-3xl bg-surface text-ink shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
      <div className="flex items-center justify-between bg-oxblood-deep px-5 py-3"><span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-oxblood-deep">Decision Making</span><span className="text-[11px] font-bold text-white/85">Sample case</span></div>
      <div className="p-5 sm:p-6">
        <p className="font-display text-[19px] font-bold leading-tight">{CASE.title}</p>
        <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink-2">{CASE.text}</p>
        <ul className="mt-5 grid gap-2.5">
          {CASE.options.map((o, i) => {
            const chosen = pick === i;
            return (
              <li key={o.t}>
                <button type="button" disabled={done} onClick={() => setPick(i)} data-track="xat_dm_answer"
                  className={clsx("flex min-h-[52px] w-full items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-[14px] transition", !done && "border-line bg-white hover:-translate-y-px hover:border-oxblood hover:bg-oxblood-tint hover:shadow-card", done && o.best && "border-teal bg-teal-tint", done && !o.best && chosen && "border-oxblood bg-oxblood-tint", done && !o.best && !chosen && "border-line bg-white opacity-70")}>
                  <span className={clsx("mt-px flex size-6 flex-none items-center justify-center rounded-full border text-[11px] font-bold", done && o.best ? "border-teal bg-teal text-white" : done && chosen ? "border-oxblood bg-oxblood text-white" : "border-line-strong text-ink-faint")}>{done && o.best ? <Check className="size-3.5" aria-hidden /> : done && chosen ? <X className="size-3.5" aria-hidden /> : "ABCDE"[i]}</span>
                  <span className="min-w-0"><span className="block font-medium text-ink">{o.t}</span>{done && <span className="mt-1.5 block animate-fade-up text-[12.5px] leading-[1.55] text-ink-2">{o.best ? <b className="text-teal">The best option. </b> : null}{o.why}</span>}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex items-center justify-between gap-3 text-[12.5px] text-ink-muted">
          <span>{!done ? "Pick the best course of action." : right ? "You picked the best option." : "Not the best one, and now you can see why."}</span>
          {done && <button type="button" onClick={() => setPick(null)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-semibold text-ink-2 hover:bg-line-soft"><RotateCcw className="size-3.5" aria-hidden />Try again</button>}
        </div>
      </div>
    </div>
  );
}

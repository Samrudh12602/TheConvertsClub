"use client";

import clsx from "clsx";
import { Lock } from "lucide-react";
import { useInView } from "@/components/mocks/analysis/use-in-view";

export interface PartSec { short: string; name: string; questions: number }
const TONES = ["from-teal/85 to-[#0e4a45]", "from-[#E3B35A] to-[#9a6a17]", "from-oxblood-hover to-oxblood-deep"] as const;

/**
 * The XAT shape as a timeline: Part 1 is one long bar (one 170-minute clock) cut into its three sections by their number of questions; Part 2
 * (General Knowledge) is a short separate bar behind a lock. The bars grow from the left when the timeline scrolls into view.
 */
export function PartsTimeline({ part1, gk, part1Min, gkMin }: { part1: readonly PartSec[]; gk: PartSec; part1Min: number; gkMin: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const total = part1.reduce((s, x) => s + x.questions, 0);
  return (
    <div ref={ref} className="glass-dark rounded-[28px] p-5 ring-1 ring-white/10 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-4">
        <div className="min-w-0 flex-[1_1_0%]" style={{ flexGrow: part1Min }}>
          <div className="flex items-baseline justify-between"><p className="font-display text-[18px] font-bold text-surface">Part 1</p><p className="text-[12.5px] font-semibold text-gold">{part1Min} minutes · one clock · {total} questions</p></div>
          <div className="mt-3 flex h-[84px] gap-1.5 overflow-hidden rounded-2xl">
            {part1.map((s, i) => (
              <div key={s.short} className={clsx("relative flex origin-left flex-col justify-end rounded-xl bg-gradient-to-br p-3 transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", TONES[i % TONES.length])} style={{ flexGrow: s.questions, flexBasis: 0, transform: `scaleX(${seen ? 1 : 0})`, transitionDelay: `${i * 160}ms` }}>
                <span className="font-display text-[24px] font-extrabold leading-none text-white">{s.questions}</span>
                <span className="mt-0.5 truncate text-[11px] font-bold text-white/90">{s.short}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] leading-[1.6] text-dark-soft">Move between the three sections freely. +1 for right, −0.25 for wrong.</p>
        </div>
        <div className="flex-none lg:w-[24%]" style={{ minWidth: 150 }}>
          <div className="flex items-baseline justify-between"><p className="font-display text-[18px] font-bold text-surface">Part 2</p><p className="text-[12.5px] font-semibold text-teal-line">{gkMin} minutes</p></div>
          <div className="relative mt-3 flex h-[84px] items-end overflow-hidden rounded-2xl border border-dashed border-white/25 bg-white/[0.04] p-3 transition-opacity duration-1000" style={{ opacity: seen ? 1 : 0, transitionDelay: "700ms" }}>
            <Lock className="absolute right-3 top-3 size-4 text-dark-muted" aria-hidden />
            <div><span className="block font-display text-[24px] font-extrabold leading-none text-surface">{gk.questions}</span><span className="mt-0.5 block text-[11px] font-bold text-dark-soft">{gk.short}</span></div>
          </div>
          <p className="mt-3 text-[12.5px] leading-[1.6] text-dark-soft">Opens when Part 1 ends. +1, no negative, scored apart. Optional in a mock.</p>
        </div>
      </div>
    </div>
  );
}

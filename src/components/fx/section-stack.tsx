"use client";

import { useState } from "react";
import clsx from "clsx";
import { useInView } from "@/components/mocks/analysis/use-in-view";

export interface Sec { name: string; n: number; short: string }
const TONES = ["from-teal/80 to-[#0e4a45]", "from-[#E3B35A] to-[#9a6a17]", "from-oxblood-hover to-oxblood-deep", "from-[#8a4a82] to-[#4a2146]"] as const;

/**
 * The paper, layer by layer: each section of the exam is a slab in an isometric stack. The slabs sit squashed together until the stack scrolls
 * into view, then fan apart. Point at a section in the list (or a slab) and it lifts. Mouse and touch both work; with reduced motion the stack
 * is simply drawn already open.
 */
export function SectionStack({ sections, minutes, marking }: { sections: readonly Sec[]; minutes: number; marking: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const [hi, setHi] = useState<number | null>(null);
  const total = sections.reduce((s, x) => s + x.n, 0);
  const n = sections.length;
  const z = (i: number) => ((n - 1 - i) - (n - 1) / 2) * (seen ? 104 : 10) + (hi === i ? 34 : 0);
  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative mx-auto h-[360px] w-full max-w-[520px] sm:h-[430px] [perspective:1400px]">
        <span aria-hidden className="absolute left-1/2 top-1/2 size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-oxblood/40 blur-[90px]" />
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[190px] w-[300px] scale-[0.78] [transform-style:preserve-3d] [transform:translate(-50%,-50%)_rotateX(58deg)_rotateZ(-36deg)] sm:scale-100">
          {sections.map((s, i) => (
            <div
              key={s.name}
              onPointerEnter={() => setHi(i)} onPointerLeave={() => setHi(null)}
              className={clsx("absolute inset-0 rounded-2xl bg-gradient-to-br p-4 shadow-[0_24px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/25 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", TONES[i % TONES.length])}
              style={{ transform: `translateZ(${z(i)}px)`, transitionDelay: seen ? `${i * 90}ms` : "0ms" }}
            >
              <div className="flex flex-wrap gap-[3px]">{Array.from({ length: s.n }, (_, k) => <span key={k} className="size-[9px] rounded-[2px] bg-white/45" />)}</div>
              <div className="absolute inset-x-4 bottom-3 flex items-end gap-2"><span className="font-display text-[40px] font-extrabold leading-none text-white drop-shadow">{s.n}</span><span className="pb-1 text-[12px] font-bold leading-tight text-white/90">{s.short}</span></div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <ul className="flex flex-col gap-3">
          {sections.map((s, i) => (
            <li key={s.name} onPointerEnter={() => setHi(i)} onPointerLeave={() => setHi(null)} onFocus={() => setHi(i)} onBlur={() => setHi(null)} tabIndex={0}
              className={clsx("flex items-center gap-4 rounded-2xl p-4 ring-1 transition-all outline-none", hi === i ? "bg-white/[0.1] ring-gold/50" : "bg-white/[0.04] ring-white/10")}>
              <span className={clsx("flex size-12 flex-none items-center justify-center rounded-xl bg-gradient-to-br font-display text-[20px] font-extrabold text-white", TONES[i % TONES.length])}>{s.n}</span>
              <span className="min-w-0"><span className="block text-[15px] font-bold text-surface">{s.name}</span><span className="block text-[12.5px] text-dark-soft">{s.n} questions · {Math.round((s.n / total) * 100)}% of the paper</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] font-semibold text-gold"><span>{total} questions</span><span>{minutes} minutes</span><span>{marking}</span></p>
      </div>
    </div>
  );
}

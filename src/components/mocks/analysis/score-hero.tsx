"use client";

import { useId } from "react";
import { Count } from "./count";
import { useInView } from "./use-in-view";

export interface HeroStat { label: string; value: string; note: string }

/**
 * The top of the page: the score as a ring that draws itself and a number that counts up, the one-word verdict as the headline,
 * one honest sentence about where the marks went, and the four numbers that matter, set in a row rather than in boxes.
 */
export function ScoreHero({ eyebrow, score, max, verdict, line, story, stats, children }: { eyebrow: string; score: number; max: number; verdict: string; line: string; story: string; stats: HeroStat[]; children?: React.ReactNode }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  const gid = useId().replace(/:/g, "");
  const p = max > 0 ? Math.max(0, Math.min(1, score / max)) : 0;
  const R = 96, C = 2 * Math.PI * R;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <section aria-label="Your score" className="relative overflow-hidden rounded-[28px] text-surface shadow-lift ring-1 ring-white/10"
      style={{ backgroundColor: "#0f0c09", backgroundImage: "radial-gradient(900px 380px at 88% -8%, rgba(176,122,30,0.28), transparent 62%), radial-gradient(700px 420px at -8% 112%, rgba(122,31,43,0.5), transparent 60%)" }}>
      <div ref={ref} className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:gap-14">
        <div className="min-w-0">
          <p className="type-eyebrow text-gold">{eyebrow}</p>
          <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[60px]">{verdict}<span className="text-gold">.</span></h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.65] text-dark-soft">{line}</p>
          <p className="mt-5 max-w-[56ch] border-l-2 border-gold/70 pl-4 text-[14px] leading-[1.65] text-surface/90">{story}</p>
        </div>

        <div className="relative mx-auto size-[230px] flex-none sm:size-[280px]" role="img" aria-label={`Score ${score} out of ${max}`}>
          <svg viewBox="0 0 240 240" className="size-full -rotate-90">
            <defs>
              <linearGradient id={`g${gid}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#e6b85c" /><stop offset="100%" stopColor="#b07a1e" /></linearGradient>
            </defs>
            {ticks.map((i) => { const a = (i / 60) * Math.PI * 2; const r1 = 112, r2 = i % 5 === 0 ? 105 : 108.5; const f = (n: number) => Number(n.toFixed(2)); return <line key={i} x1={f(120 + Math.cos(a) * r1)} y1={f(120 + Math.sin(a) * r1)} x2={f(120 + Math.cos(a) * r2)} y2={f(120 + Math.sin(a) * r2)} stroke="rgba(255,255,255,0.22)" strokeWidth={i % 5 === 0 ? 1.6 : 1} />; })}
            <circle cx="120" cy="120" r={R} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="14" />
            <circle cx="120" cy="120" r={R} fill="none" stroke={`url(#g${gid})`} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={seen ? C * (1 - p) : C}
              className="transition-[stroke-dashoffset] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="tnum font-display text-[56px] font-bold leading-none sm:text-[68px]"><Count value={score} decimals={2} /></p>
            <p className="mt-1.5 text-[13px] font-medium text-dark-muted">out of {max}</p>
            <p className="mt-2 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-gold ring-1 ring-white/15">{Math.round(p * 100)}%</p>
          </div>
        </div>
      </div>

      <dl className="relative grid grid-cols-2 border-t border-white/10 sm:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`px-6 py-5 sm:px-9 ${i > 0 ? "sm:border-l sm:border-white/10" : ""} ${i % 2 === 1 ? "border-l border-white/10 sm:border-l" : ""} ${i >= 2 ? "border-t border-white/10 sm:border-t-0" : ""}`}>
            <dt className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-dark-muted">{s.label}</dt>
            <dd className="tnum mt-1.5 font-display text-[26px] font-bold leading-none">{s.value}</dd>
            <p className="mt-1.5 text-[11.5px] leading-[1.4] text-dark-muted">{s.note}</p>
          </div>
        ))}
      </dl>
      {children && <div className="relative flex flex-wrap items-center gap-2.5 border-t border-white/10 px-6 py-4 sm:px-9">{children}</div>}
    </section>
  );
}

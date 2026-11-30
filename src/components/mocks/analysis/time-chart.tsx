"use client";

import { useState } from "react";
import clsx from "clsx";
import { mmss, type Outcome } from "@/lib/mock-analysis";
import type { TimeBucket } from "@/lib/mock-story";
import { useInView } from "./use-in-view";

export interface TimePoint { number: number; timeSec: number; outcome: Outcome; section: string }

const FILL: Record<Outcome, string> = { correct: "var(--color-teal)", wrong: "var(--color-oxblood)", skipped: "var(--color-ink-faint)" };
const WORD: Record<Outcome, string> = { correct: "right", wrong: "wrong", skipped: "blank" };
const short = (n: string) => (n.length > 20 ? n.split(/[ ,&]+/).slice(0, 2).join(" ") : n);

/**
 * Time on every question: a stem and a dot each, coloured by how it went, on top of soft bands for each section and a dashed line for an even pace.
 * Touch or hover a dot to read it. Below, the same questions grouped by how long they took, with how those went.
 */
export function TimeChart({ points, pace, buckets }: { points: TimePoint[]; pace: number; buckets: TimeBucket[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const [pick, setPick] = useState<TimePoint | null>(null);
  const W = 960, H = 300, L = 42, R = 10, T = 18, B = 46;
  const maxT = Math.max(pace * 3, Math.min(Math.max(...points.map((p) => p.timeSec), 1), pace * 5));
  const bw = (W - L - R) / points.length;
  const base = H - B;
  const y = (t: number) => base - (Math.min(t, maxT) / maxT) * (base - T);
  const x = (i: number) => L + i * bw + bw / 2;
  const step = maxT > 240 ? 120 : maxT > 120 ? 60 : 30;
  const ticks = Array.from({ length: Math.floor(maxT / step) + 1 }, (_, i) => i * step);
  const bands: { name: string; from: number; to: number }[] = [];
  points.forEach((p, i) => { const g = bands[bands.length - 1]; if (g && g.name === p.section) g.to = i; else bands.push({ name: p.section, from: i, to: i }); });
  const best = [...buckets].filter((b) => b.accuracy !== null && b.total >= 3).sort((a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0))[0];

  return (
    <div ref={ref}>
      <div className="min-h-[44px] text-[13px] text-ink-muted" aria-live="polite">
        {pick ? <p><b className="text-ink">Question {pick.number}</b> · {short(pick.section)} · <span className="tnum">{mmss(pick.timeSec)}</span> · <b style={{ color: FILL[pick.outcome] }}>{WORD[pick.outcome]}</b></p> : <p>Touch a dot to see that question. The dashed line is an even share of the clock: about <b className="text-ink">{Math.round(pace)} seconds</b> a question.</p>}
      </div>
      <div className="-mx-2 overflow-x-auto px-2"><div className="min-w-[640px]">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Time spent on each question, coloured by whether it was right, wrong or blank" onMouseLeave={() => setPick(null)}>
          {bands.map((g, k) => (
            <g key={g.name}>
              {k % 2 === 0 && <rect x={L + g.from * bw} y={T - 6} width={(g.to - g.from + 1) * bw} height={base - T + 6} fill="var(--color-line-soft)" opacity="0.7" rx="6" />}
              <text x={L + ((g.from + g.to + 1) / 2) * bw} y={H - 22} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-ink-muted)">{short(g.name)}</text>
            </g>
          ))}
          {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-faint)">{t >= 60 ? `${t / 60}m` : `${t}s`}</text></g>)}
          <line x1={L} x2={W - R} y1={y(pace)} y2={y(pace)} stroke="var(--color-gold)" strokeWidth="2" strokeDasharray="7 6" />
          {points.map((p, i) => {
            const cy = y(p.timeSec);
            const hollow = p.outcome === "skipped";
            return (
              <g key={p.number} onMouseEnter={() => setPick(p)} onClick={() => setPick(p)} style={{ transition: "transform 650ms cubic-bezier(0.22,1,0.36,1), opacity 500ms", transitionDelay: `${i * 14}ms`, transform: seen ? "translateY(0)" : `translateY(${base - cy}px)`, opacity: seen ? 1 : 0, cursor: "pointer" }} className="motion-reduce:!transition-none">
                <rect x={x(i) - 1.2} y={cy} width="2.4" height={Math.max(1, base - cy)} rx="1.2" fill={FILL[p.outcome]} opacity={pick?.number === p.number ? 0.9 : 0.35} />
                <circle cx={x(i)} cy={cy} r={pick?.number === p.number ? 7 : 5} fill={hollow ? "var(--color-card)" : FILL[p.outcome]} stroke={FILL[p.outcome]} strokeWidth="2" />
                <circle cx={x(i)} cy={cy} r="12" fill="transparent"><title>{`Question ${p.number}: ${mmss(p.timeSec)}, ${WORD[p.outcome]}`}</title></circle>
              </g>
            );
          })}
          {points.map((p, i) => (p.number === 1 || p.number % 10 === 0) ? <text key={`n${p.number}`} x={x(i)} y={base + 15} textAnchor="middle" fontSize="11" fill="var(--color-ink-faint)">{p.number}</text> : null)}
        </svg>
      </div></div>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] font-medium text-ink-muted">
        {(["correct", "wrong", "skipped"] as const).map((o) => <span key={o} className="inline-flex items-center gap-1.5"><i className="inline-block size-3 rounded-full border-2" style={{ borderColor: FILL[o], background: o === "skipped" ? "transparent" : FILL[o] }} />{o === "skipped" ? "Blank" : o === "correct" ? "Right" : "Wrong"}</span>)}
        <span className="inline-flex items-center gap-1.5"><i className="inline-block h-0 w-5 border-t-2 border-dashed border-gold" />Even pace</span>
      </div>

      <h3 className="mt-9 font-display text-[17px] font-bold text-ink">How long you took, and how it went</h3>
      <p className="mt-1 text-[13px] leading-[1.6] text-ink-muted">{best ? <>You were most accurate on questions that took <b className="text-ink">{best.label.toLowerCase()}</b> time ({best.accuracy}% of those you answered were right).</> : "Questions grouped by how long they took."}</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
        {buckets.map((b, i) => (
          <li key={b.key}>
            <p className="text-[12.5px] font-semibold text-ink">{b.label}</p>
            <p className="text-[11px] text-ink-faint">{b.hint}</p>
            <p className="tnum mt-1.5 font-display text-[26px] font-bold leading-none text-ink">{b.total}</p>
            <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-line-soft" aria-hidden>
              {([["correct", b.correct], ["wrong", b.wrong], ["skipped", b.skipped]] as const).map(([o, n]) => <span key={o} className="block h-full transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: seen && b.total ? `${(n / b.total) * 100}%` : "0%", background: FILL[o], opacity: o === "skipped" ? 0.4 : 1, transitionDelay: `${300 + i * 120}ms` }} />)}
            </div>
            <p className={clsx("mt-1.5 text-[12px]", b.accuracy === null ? "text-ink-faint" : "text-ink-2")}>{b.accuracy === null ? "None answered" : <><b className="tnum text-ink">{b.accuracy}%</b> right when answered</>}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

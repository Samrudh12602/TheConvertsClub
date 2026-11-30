"use client";

import { useState } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useInView } from "./use-in-view";
import { Count } from "./count";

export interface SectionTopic { label: string; correct: number; wrong: number; skipped: number; total: number; avgSec: number }
export interface SectionRow { topics?: SectionTopic[]; name: string; score: number; max: number; pct: number; correct: number; wrong: number; skipped: number; total: number; attemptPct: number; accuracy: number | null; secPerQ: number; pace: number }
const short = (n: string) => (n.length > 18 ? n.split(/[ ,&]+/).slice(0, 2).join(" ") : n);
const num = (n: number) => String(Math.round(n * 100) / 100);

function Radar({ rows, seen }: { rows: SectionRow[]; seen: boolean }) {
  const S = 260, c = S / 2, r = 86, n = rows.length;
  const ang = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const q = (n: number) => n.toFixed(2);
  const pt = (i: number, f: number) => `${q(c + Math.cos(ang(i)) * r * f)},${q(c + Math.sin(ang(i)) * r * f)}`;
  return (
    <svg viewBox={`-70 -6 ${S + 140} ${S + 12}`} className="mx-auto size-full max-w-[340px] overflow-visible" role="img" aria-label="Score in each section as a share of its marks">
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={rows.map((_, i) => pt(i, f)).join(" ")} fill="none" stroke="var(--color-line)" strokeWidth="1" />)}
      {rows.map((_, i) => <line key={i} x1={c} y1={c} x2={q(c + Math.cos(ang(i)) * r)} y2={q(c + Math.sin(ang(i)) * r)} stroke="var(--color-line)" />)}
      <g style={{ transformOrigin: `${c}px ${c}px`, transform: seen ? "scale(1)" : "scale(0)", transition: "transform 1100ms cubic-bezier(0.22,1,0.36,1)" }} className="motion-reduce:!transition-none">
        <polygon points={rows.map((x, i) => pt(i, Math.max(0.04, x.pct / 100))).join(" ")} fill="var(--color-teal)" fillOpacity="0.16" stroke="var(--color-teal)" strokeWidth="2.5" strokeLinejoin="round" />
        {rows.map((x, i) => { const [px, py] = pt(i, Math.max(0.04, x.pct / 100)).split(",").map(Number); return <circle key={i} cx={px} cy={py} r="4.5" fill="var(--color-teal)" stroke="var(--color-card)" strokeWidth="2" />; })}
      </g>
      {rows.map((x, i) => {
        const lx = q(c + Math.cos(ang(i)) * (r + 20)), ly = Number(q(c + Math.sin(ang(i)) * (r + 20)));
        return <text key={x.name} x={lx} y={ly + 4} textAnchor={Math.abs(Math.cos(ang(i))) < 0.3 ? "middle" : Math.cos(ang(i)) > 0 ? "start" : "end"} fontSize="11" fontWeight="600" fill="var(--color-ink-muted)">{short(x.name)}</text>;
      })}
    </svg>
  );
}

/** Each section as a line of the page: the share of its marks you got as a big number, how the questions split, and your pace against an even one. */
export function SectionsChart({ rows }: { rows: SectionRow[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const [openSec, setOpenSec] = useState<string | null>(null);
  return (
    <div ref={ref} className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <ul className="flex flex-col">
        {rows.map((s, i) => {
          const t = s.total || 1;
          const tone = s.pct >= 70 ? "text-teal" : s.pct >= 40 ? "text-gold-deep" : "text-oxblood";
          return (
            <li key={s.name} className="border-b border-line-soft py-5 first:pt-0 last:border-b-0">
              <div className="flex items-baseline justify-between gap-4">
                <p className="min-w-0 text-[14px] font-semibold leading-[1.35] text-ink">{s.name}</p>
                <p className={`tnum flex-none font-display text-[34px] font-bold leading-none ${tone}`}><Count value={s.pct} suffix="%" /></p>
              </div>
              <p className="tnum mt-0.5 text-[12px] text-ink-faint">{num(s.score)} of {s.max} marks</p>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-line-soft" role="img" aria-label={`${s.correct} right, ${s.wrong} wrong, ${s.skipped} blank`}>
                {([["var(--color-teal)", s.correct], ["var(--color-oxblood)", s.wrong], ["var(--color-line-strong)", s.skipped]] as const).map(([bg, n], k) => (
                  <span key={k} className="block h-full transition-[width] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ width: seen ? `${(n / t) * 100}%` : "0%", background: bg, transitionDelay: `${i * 140 + k * 120}ms` }} />
                ))}
              </div>
              <p className="tnum mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-2">
                <span><b className="text-teal">{s.correct}</b> right</span><span><b className="text-oxblood">{s.wrong}</b> wrong</span><span><b>{s.skipped}</b> blank</span>
                <span className="text-ink-muted">· attempted {s.attemptPct}%{s.accuracy !== null ? `, ${s.accuracy}% accurate` : ""}</span>
              </p>
              <div className="mt-2 flex items-center gap-3 text-[12px] text-ink-muted">
                <span className="w-[110px] flex-none">{s.secPerQ}s a question</span>
                <span className="relative h-1.5 flex-1 rounded-full bg-line-soft" aria-hidden>
                  <span className="absolute inset-y-0 left-0 rounded-full bg-ink-2 transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: seen ? `${Math.min(100, (s.secPerQ / (s.pace * 2)) * 100)}%` : "0%", transitionDelay: `${300 + i * 140}ms` }} />
                  <span className="absolute -top-1 bottom-[-4px] w-px bg-gold" style={{ left: "50%" }} title={`Even pace ${s.pace}s`} />
                </span>
                <span className="w-[88px] flex-none text-right">pace {s.pace}s</span>
              </div>
              {s.topics && s.topics.length > 0 && (
                <>
                  <button type="button" onClick={() => setOpenSec(openSec === s.name ? null : s.name)} aria-expanded={openSec === s.name} className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-oxblood hover:underline">
                    {openSec === s.name ? "Hide topics" : `See the ${s.topics.length} topics in this section`}<ChevronDown className={clsx("size-3.5 transition-transform", openSec === s.name && "rotate-180")} aria-hidden />
                  </button>
                  <div className={clsx("grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none", openSec === s.name ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <ul className="min-h-0 overflow-hidden">
                      {s.topics.map((t) => {
                        const p = t.total ? Math.round((t.correct / t.total) * 100) : 0;
                        return (
                          <li key={t.label} className="flex items-center gap-3 py-1.5 text-[12.5px]">
                            <span className="w-[42%] min-w-0 flex-none truncate text-ink-2">{t.label}</span>
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-soft"><span className="block h-full rounded-full" style={{ width: `${Math.max(p, 4)}%`, background: p >= 70 ? "var(--color-teal)" : p >= 40 ? "var(--color-gold)" : "var(--color-oxblood)" }} /></span>
                            <span className="tnum w-[64px] flex-none text-right text-ink-muted"><b className="text-ink">{t.correct}</b> of {t.total}</span>
                            <span className="tnum hidden w-[44px] flex-none text-right text-ink-faint sm:block">{t.avgSec}s</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length >= 3 && <div className="hidden xl:block"><Radar rows={rows} seen={seen} /></div>}
    </div>
  );
}

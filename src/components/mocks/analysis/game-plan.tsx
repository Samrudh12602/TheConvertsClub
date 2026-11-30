"use client";

import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { useInView } from "./use-in-view";
import { Count } from "./count";
import { KIND_LABEL, type TopicKind, type WhatIf } from "@/lib/mock-plan";

export interface PlanTopic { name: string; label: string; section: string; stake: number; kind: TopicKind; advice: string; hasMissed: boolean }
const num = (n: number) => String(Math.round(n * 100) / 100);
const TAG: Record<TopicKind, string> = { gap: "bg-oxblood-tint text-oxblood", careless: "bg-gold-tint text-gold-deep", avoided: "bg-line-soft text-ink-2", steady: "bg-line-soft text-ink-2", strong: "bg-teal-tint text-teal" };

/**
 * What to do with this paper: where it could have landed with two changes, the five topics worth the most marks (each with a plain
 * instruction), and the order to attempt the sections in. Rule-based and from this one paper only.
 */
export function GamePlan({ w, topics, order }: { w: WhatIf; topics: PlanTopic[]; order: { name: string; pct: number; why: string }[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / w.max) * 100))}%`;
  const careless = Math.min(w.careless.marks, w.max - w.current);
  const blanks = Math.min(w.blanks.marks, w.max - w.current - careless);
  const open = (topic: string) => window.dispatchEvent(new CustomEvent("tcc:analysis-filter", { detail: { topic } }));
  const segs = [
    { key: "now", w: w.current, cls: "from-teal to-[#2a8c83]", label: "Your score" },
    { key: "care", w: careless, cls: "from-gold to-[#d4a04a]", label: "Careless errors fixed" },
    { key: "blank", w: blanks, cls: "from-[#d9c08a] to-[#ead9b3]", label: "Blanks attempted" },
  ];
  let left = 0;
  const placed = segs.map((s) => { const p = { ...s, left }; left += s.w; return p; });
  return (
    <div ref={ref} className="flex flex-col gap-12">
      <div>
        <h3 className="font-display text-[17px] font-bold text-ink">Where this paper could have landed</h3>
        <p className="mt-1 max-w-[62ch] text-[13px] leading-[1.65] text-ink-muted">
          {w.careless.count > 0 || w.blanks.count > 0
            ? <>With {w.careless.count > 0 ? <>the {w.careless.count} careless wrong answer{w.careless.count === 1 ? "" : "s"} right</> : null}{w.careless.count > 0 && w.blanks.count > 0 ? " and " : null}{w.blanks.count > 0 ? <>{w.blanks.count} blank{w.blanks.count === 1 ? "" : "s"} attempted at your own accuracy</> : null}, you would have scored about <b className="text-ink">{num(w.projected)}</b> instead of {num(w.current)}. An estimate from this paper, not a promise.</>
            : "There was nothing careless or blank to win back on this paper."}
        </p>
        <div className="relative mt-5 h-9 overflow-hidden rounded-full bg-line-soft" aria-hidden>
          {placed.map((s, i) => <span key={s.key} className={clsx("absolute inset-y-0 bg-gradient-to-r transition-[width] duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", s.cls)} style={{ left: pct(s.left), width: seen ? pct(s.w) : "0%", transitionDelay: `${i * 350}ms` }} />)}
        </div>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-ink-muted">
            <li className="inline-flex items-center gap-1.5"><i className="size-3 rounded-full bg-teal" />Your score <b className="tnum text-ink">{num(w.current)}</b></li>
            {w.careless.count > 0 && <li className="inline-flex items-center gap-1.5"><i className="size-3 rounded-full bg-gold" />Careless errors fixed <b className="tnum text-ink">+{num(w.careless.marks)}</b></li>}
            {w.blanks.count > 0 && <li className="inline-flex items-center gap-1.5"><i className="size-3 rounded-full bg-[#d9c08a]" />Blanks attempted <b className="tnum text-ink">+{num(w.blanks.marks)}</b></li>}
          </ul>
          <p className="text-right"><span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-faint">Could have scored about</span><span className="tnum font-display text-[40px] font-bold leading-none text-ink"><Count value={w.projected} decimals={2} /></span><span className="ml-1.5 text-[14px] text-ink-faint">of {w.max}</span></p>
        </div>
      </div>

      <div>
        <h3 className="font-display text-[17px] font-bold text-ink">The five topics worth the most marks</h3>
        <p className="mt-1 text-[13px] text-ink-muted">Ranked by the marks they cost you here: wrong answers (including negative marking) and blanks.</p>
        <ol className="mt-4 flex flex-col">
          {topics.map((t, i) => (
            <li key={t.name} className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-3 border-b border-line-soft py-5 first:pt-1 last:border-b-0">
              <span className="font-display text-[26px] font-bold leading-none text-ink-faint">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[15px] font-semibold text-ink">{t.label}</p>
                  <span className={clsx("rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none", TAG[t.kind])}>{KIND_LABEL[t.kind].label}</span>
                  <span className="tnum text-[12px] text-ink-faint">{num(t.stake)} marks at stake · {t.section}</span>
                </div>
                <p className="mt-1.5 max-w-[66ch] text-[13.5px] leading-[1.7] text-ink-muted">{t.advice}</p>
                {t.hasMissed && <button type="button" onClick={() => open(t.name)} className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-oxblood hover:underline">Show these questions<ArrowRight className="size-3.5" aria-hidden /></button>}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="font-display text-[17px] font-bold text-ink">The order to attempt the sections in</h3>
        <p className="mt-1 text-[13px] text-ink-muted">From what this paper shows: strongest first, so you bank marks before the hard section can take your time.</p>
        <ol className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {order.map((s, i) => (
            <li key={s.name} className="flex gap-3.5">
              <span className={clsx("flex size-9 flex-none items-center justify-center rounded-full font-display text-[15px] font-bold", i === 0 ? "bg-teal text-white" : i === order.length - 1 ? "bg-oxblood text-white" : "bg-line-soft text-ink")}>{i + 1}</span>
              <div className="min-w-0"><p className="text-[13.5px] font-semibold text-ink">{s.name} <span className="tnum font-normal text-ink-faint">· {s.pct}%</span></p><p className="mt-0.5 text-[12.5px] leading-[1.55] text-ink-muted">{s.why}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

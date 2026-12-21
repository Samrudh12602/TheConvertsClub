"use client";

import { Count } from "@/components/mocks/analysis/count";
import { useInView } from "@/components/mocks/analysis/use-in-view";
import { CAT_ON } from "@/lib/cat";

export interface DashData { total: number; score: number; accuracy: number; att: number; of: number; attLabel?: string; sections: [string, number, string][]; wrong: [string, number, number][]; note?: string }

/** The sample analysis. It draws itself as it scrolls into view: the ring sweeps, the bars fill, the numbers count up. Pass `data` for another exam's sample. */
export function AnalysisDash({ data }: { data?: DashData } = {}) {
  const [ref, seen] = useInView<HTMLDivElement>(0.25);
  const d: DashData = data ?? {
    total: CAT_ON ? 204 : 60, score: CAT_ON ? 96 : 38, accuracy: 68, att: CAT_ON ? 52 : 46, of: CAT_ON ? 68 : 60,
    sections: CAT_ON ? [["VARC", 64, "bg-teal"], ["DILR", 38, "bg-oxblood"], ["QA", 52, "bg-gold"]] : [["VALR", 64, "bg-teal"], ["Decision Making", 38, "bg-oxblood"], ["Quant & DI", 52, "bg-gold"]],
    wrong: [["Rushed and wrong", 5, 40], ["Long time, still wrong", 4, 32], ["Never reached", 8, 64]],
  };
  const { total, score, att, of, sections, wrong } = d;
  return (
    <div ref={ref} className="overflow-hidden rounded-3xl border border-line bg-card shadow-lift" aria-label="Sample analysis">
      <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample analysis</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
        <div className="mt-5 flex items-center gap-5 sm:gap-7">
          <div className="relative size-[132px] flex-none">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-line-soft)" strokeWidth="11" /><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-oxblood)" strokeWidth="11" strokeLinecap="round" strokeDasharray="314" strokeDashoffset={seen ? 314 * (1 - score / total) : 314} className="transition-[stroke-dashoffset] duration-[1600ms] ease-out motion-reduce:transition-none" /></svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="tnum font-display text-[36px] font-bold leading-none text-ink"><Count value={score} /></span><span className="text-[11px] font-semibold text-ink-faint">of {total}</span></div>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2.5 text-center">
            <div className="rounded-xl bg-surface p-3"><p className="type-label text-ink-faint">Accuracy</p><p className="tnum mt-1.5 font-display text-[22px] font-bold text-ink"><Count value={d.accuracy} suffix="%" /></p></div>
            <div className="rounded-xl bg-surface p-3"><p className="type-label text-ink-faint">{d.attLabel ?? "Attempted"}</p><p className="tnum mt-1.5 font-display text-[22px] font-bold text-ink"><Count value={att} /><span className="text-[13px] text-ink-faint"> / {of}</span></p></div>
          </div>
        </div>
        <p className="mt-6 text-[12.5px] font-semibold text-ink">By section</p>
        <div className="mt-2.5 space-y-3">{sections.map(([k, v, c], i) => <div key={k}><div className="flex justify-between text-[12px] text-ink-2"><span>{k}</span><span className="tnum font-semibold">{v}%</span></div><div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line-soft"><div className={`h-full origin-left rounded-full ${c} transition-transform duration-1000 ease-out motion-reduce:transition-none`} style={{ transform: `scaleX(${seen ? v / 100 : 0})`, transitionDelay: seen ? `${400 + i * 160}ms` : "0ms" }} /></div></div>)}</div>
        <p className="mt-6 text-[12.5px] font-semibold text-ink">What went wrong</p>
        <div className="mt-2.5 space-y-2.5">{wrong.map(([k, n, w], i) => <div key={k}><div className="flex justify-between text-[12px] text-ink-2"><span>{k}</span><span className="tnum font-semibold">{n} questions</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-line-soft"><div className="h-full origin-left rounded-full bg-oxblood/80 transition-transform duration-1000 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${seen ? w / 100 : 0})`, transitionDelay: seen ? `${900 + i * 160}ms` : "0ms" }} /></div></div>)}</div>
        {d.note && <p className="mt-5 rounded-xl bg-surface px-3.5 py-2.5 text-[12px] leading-[1.55] text-ink-2">{d.note}</p>}
      </div>
    </div>
  );
}

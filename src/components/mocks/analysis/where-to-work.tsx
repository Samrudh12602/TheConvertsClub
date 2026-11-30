"use client";

import { useInView } from "./use-in-view";

export interface AreaRow { name: string; correct: number; total: number }

/** Skill areas, weakest first, as a ranking. Topics you missed are buttons: pressing one opens only those questions below. */
export function WhereToWork({ areas, topics, strong }: { areas: AreaRow[]; topics: { name: string; label: string; right: number; total: number }[]; strong: string[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const open = (topic: string) => {
    window.dispatchEvent(new CustomEvent("tcc:analysis-filter", { detail: { topic } }));
  };
  return (
    <div ref={ref}>
      <ol className="flex flex-col gap-3.5">
        {areas.map((t, i) => {
          const p = t.total ? Math.round((t.correct / t.total) * 100) : 0;
          const tone = p >= 70 ? "var(--color-teal)" : p >= 40 ? "var(--color-gold)" : "var(--color-oxblood)";
          return (
            <li key={t.name} className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-x-3">
              <span className="tnum font-display text-[13px] font-bold text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="flex items-baseline justify-between gap-3 text-[13px]"><span className="min-w-0 truncate font-medium text-ink">{t.name}</span><span className="tnum flex-none text-ink-muted"><b className="text-ink">{t.correct}</b> of {t.total}</span></div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line-soft" aria-hidden><span className="block h-full rounded-full transition-[width] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ width: seen ? `${Math.max(p, 3)}%` : "0%", background: tone, transitionDelay: `${i * 90}ms` }} /></div>
              </div>
            </li>
          );
        })}
      </ol>
      {topics.length > 0 && (
        <div className="mt-8">
          <h3 className="font-display text-[16px] font-bold text-ink">Topics to revisit</h3>
          <p className="mt-1 text-[12.5px] text-ink-muted">Press a topic to see the questions you missed in it.</p>
          <p className="mt-3 flex flex-wrap gap-2">
            {topics.map((t) => <button key={t.name} type="button" onClick={() => open(t.name)} className="rounded-full border border-line-strong bg-card px-3.5 py-2 text-[12.5px] font-semibold text-ink-2 transition hover:border-ink hover:bg-ink hover:text-white">{t.label} <span className="tnum ml-1 text-ink-faint">{t.right}/{t.total}</span></button>)}
          </p>
        </div>
      )}
      {strong.length > 0 && <p className="mt-6 text-[13px] leading-[1.6] text-ink-muted"><b className="text-teal">Fully right on:</b> {strong.join(", ")}.</p>}
    </div>
  );
}

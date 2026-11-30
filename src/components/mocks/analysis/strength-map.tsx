"use client";

import clsx from "clsx";
import { useInView } from "./use-in-view";
import { KIND_LABEL, type TopicKind } from "@/lib/mock-plan";

export interface MapTopic { name: string; label: string; correct: number; wrong: number; skipped: number; total: number; pctCorrect: number; kind: TopicKind }
export interface MapSection { name: string; pct: number; topics: MapTopic[] }

const SHADE = (p: number) => (p >= 75 ? "border-teal bg-teal-tint" : p >= 50 ? "border-[#c9a45a] bg-gold-tint" : p >= 25 ? "border-[#d08a5a] bg-[#fbeadd]" : "border-oxblood bg-oxblood-tint");
const CHIP: Record<TopicKind, string> = { strong: "text-teal", steady: "text-ink-muted", careless: "text-gold-deep", gap: "text-oxblood", avoided: "text-ink-muted" };

/**
 * Every topic in the paper, grouped by section, each as a tile shaded by how much of it you got right. Strong topics are green, shaky ones warm.
 * Pressing a tile with missed questions opens just those questions further down.
 */
export function StrengthMap({ sections }: { sections: MapSection[] }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.15);
  const open = (topic: string) => window.dispatchEvent(new CustomEvent("tcc:analysis-filter", { detail: { topic } }));
  return (
    <div ref={ref} className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12px] font-medium text-ink-muted">
        {([["border-teal bg-teal-tint", "75% or more right"], ["border-[#c9a45a] bg-gold-tint", "50 to 74%"], ["border-[#d08a5a] bg-[#fbeadd]", "25 to 49%"], ["border-oxblood bg-oxblood-tint", "under 25%"]] as const).map(([c, l]) => <span key={l} className="inline-flex items-center gap-1.5"><i className={clsx("inline-block size-3.5 rounded border-l-4", c)} />{l}</span>)}
      </div>
      {sections.map((s, si) => (
        <div key={s.name}>
          <p className="flex items-baseline justify-between gap-3 border-b border-line pb-2"><span className="text-[13.5px] font-semibold text-ink">{s.name}</span><span className="tnum flex-none text-[12px] text-ink-muted">{s.pct}% of the marks kept</span></p>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {s.topics.map((t, ti) => {
              const missed = t.wrong + t.skipped > 0;
              return (
                <li key={t.name} className="transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: seen ? "none" : "translateY(10px)", opacity: seen ? 1 : 0, transitionDelay: `${si * 100 + ti * 40}ms` }}>
                  <button type="button" disabled={!missed} onClick={() => open(t.name)} className={clsx("group flex h-full w-full flex-col rounded-lg border-l-4 px-3.5 py-3 text-left", SHADE(t.pctCorrect), missed ? "transition hover:-translate-y-px hover:shadow-card" : "cursor-default")}>
                    <span className="flex items-baseline justify-between gap-2"><span className="min-w-0 truncate text-[13px] font-semibold text-ink">{t.label}</span><span className="tnum flex-none text-[12px] text-ink-2"><b>{t.correct}</b>/{t.total}</span></span>
                    <span className={clsx("mt-1 text-[11.5px] font-semibold", CHIP[t.kind])}>{KIND_LABEL[t.kind].label}<span className="ml-1.5 font-normal text-ink-faint">{t.wrong > 0 ? `${t.wrong} wrong` : ""}{t.wrong > 0 && t.skipped > 0 ? ", " : ""}{t.skipped > 0 ? `${t.skipped} blank` : ""}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

"use client";

import clsx from "clsx";
import { useInView } from "./use-in-view";
import type { Waterfall } from "@/lib/mock-story";

const m = (n: number) => String(Math.round(n * 100) / 100);
const TONE = { wrong: "from-oxblood to-[#a8324a]", blank: "from-[#a49a8d] to-[#c6bdb0]", skip: "from-gold to-[#d4a04a]" } as const;

/**
 * The paper's full marks, and what took them away, one step at a time, down to the score. Every bar sits on the same 0 to full-marks line,
 * so you can see at a glance which mistake cost the most. The bars draw themselves in order when this scrolls into view.
 */
export function MarksWaterfall({ w, note }: { w: Waterfall; note?: string | null }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.25);
  const stepRows = w.steps.map((s, k) => {
    const before = w.total - w.steps.slice(0, k).reduce((n, x) => n + x.marks, 0);
    const to = before - s.marks;
    return { key: s.key, label: s.label, detail: s.detail, from: Math.max(0, (to / w.total) * 100), width: (s.marks / w.total) * 100, value: `−${m(s.marks)}`, cls: TONE[s.key], valueCls: s.key === "wrong" ? "text-oxblood" : s.key === "skip" ? "text-gold-deep" : "text-ink-muted" };
  });
  const rows = [
    { key: "total", label: "Full marks", detail: "What a perfect paper is worth", from: 0, width: 100, value: m(w.total), cls: "from-ink to-[#3a332b]", valueCls: "text-ink" },
    ...stepRows,
    { key: "score", label: "Your score", detail: "What you kept", from: 0, width: Math.max(0, (w.score / w.total) * 100), value: m(w.score), cls: "from-teal to-[#2a8c83]", valueCls: "text-teal" },
  ];
  return (
    <div ref={ref}>
      <ol className="flex flex-col">
        {rows.map((r, i) => (
          <li key={r.key} className="grid items-center gap-x-5 gap-y-1.5 border-b border-line-soft py-4 last:border-b-0 sm:grid-cols-[minmax(150px,0.8fr)_minmax(0,2fr)_72px]">
            <div className="min-w-0"><p className="text-[14px] font-semibold text-ink">{r.label}</p><p className="mt-0.5 text-[12px] leading-[1.45] text-ink-faint">{r.detail}</p></div>
            <div className="relative h-7 rounded-full bg-line-soft" aria-hidden>
              <span className={clsx("absolute inset-y-0 rounded-full bg-gradient-to-r transition-[width,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", r.cls)}
                style={{ left: `${r.from}%`, width: seen ? `${Math.max(r.width, 1.2)}%` : "0%", opacity: seen ? 1 : 0, transitionDelay: `${i * 220}ms` }} />
            </div>
            <p className={clsx("tnum text-right font-display text-[20px] font-bold leading-none", r.valueCls)}>{r.value}</p>
          </li>
        ))}
      </ol>
      {note && <p className="mt-4 max-w-[62ch] text-[13px] leading-[1.65] text-ink-muted">{note}</p>}
    </div>
  );
}

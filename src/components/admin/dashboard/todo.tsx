"use client";

import { useState } from "react";
import clsx from "clsx";
import { CheckCircle2, ListChecks } from "lucide-react";

export interface TodoSection { key: string; label: string; count: number; node: React.ReactNode }

/** Everything waiting on the owner, one tab per kind, with the buttons to deal with it right there. */
export function TodoCard({ sections }: { sections: TodoSection[] }) {
  const [tab, setTab] = useState("all");
  const open = sections.filter((s) => s.count > 0);
  const total = open.reduce((n, s) => n + s.count, 0);
  const current = open.some((s) => s.key === tab) ? tab : "all";
  const chip = (key: string, label: string, n: number) => (
    <button key={key} type="button" aria-pressed={current === key} onClick={() => setTab(key)} className={clsx("flex min-h-9 flex-none items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition", current === key ? "bg-ink text-white" : "border border-line bg-card text-ink-muted hover:border-ink")}>{label}<span className={clsx("tnum", current === key ? "text-white/70" : "text-ink-faint")}>{n}</span></button>
  );
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card shadow-card" aria-label="Do these now">
      <header className="flex items-center gap-3 border-b border-line-soft px-4 py-3">
        <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-brand text-white shadow-glow"><ListChecks className="size-[18px]" aria-hidden /></span>
        <div><h2 className="font-display text-[16px] font-bold leading-tight text-ink">Do these now</h2><p className="text-[11.5px] text-ink-faint">{total ? `${total} thing${total === 1 ? "" : "s"} waiting on you` : "Nothing is waiting on you"}</p></div>
      </header>
      {total === 0 ? (
        <div className="flex items-center justify-center gap-2 px-4 py-8 text-[13px] font-medium text-ink-muted"><CheckCircle2 className="size-5 text-teal" aria-hidden />All clear.</div>
      ) : (
        <>
          <div className="flex gap-1.5 overflow-x-auto border-b border-line-soft px-3.5 py-2.5">{chip("all", "Everything", total)}{open.map((s) => chip(s.key, s.label, s.count))}</div>
          <div className="max-h-[520px] overflow-y-auto">
            {open.filter((s) => current === "all" || s.key === current).map((s) => (
              <div key={s.key} className="animate-fade-in border-b border-line-soft px-4 py-3 last:border-b-0">
                <p className="type-label mb-2 text-ink-faint">{s.label}</p>
                {s.node}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

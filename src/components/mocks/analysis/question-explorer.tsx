"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import { mmss, type Outcome } from "@/lib/mock-analysis";
import { stripMarkup } from "@/lib/rich";
import { topicLabel } from "@/lib/mock-topics";
import { RichText } from "@/components/mocks/rich-text";
import type { MissGroup, ReviewItem } from "@/components/mocks/result-parts";
import { useInView } from "./use-in-view";

const LET = ["A", "B", "C", "D", "E"];
const WORD: Record<Outcome, string> = { correct: "Right", wrong: "Wrong", skipped: "Blank" };
const DOT: Record<Outcome, string> = { correct: "bg-teal text-white", wrong: "bg-oxblood text-white", skipped: "bg-card text-ink-muted ring-2 ring-inset ring-line-strong" };
const BAR: Record<Outcome, string> = { correct: "bg-teal", wrong: "bg-oxblood", skipped: "bg-line-strong" };
const CHIP: Record<Outcome, string> = { correct: "bg-teal-tint text-teal", wrong: "bg-oxblood-tint text-oxblood", skipped: "bg-line-soft text-ink-muted" };
const ICON: Record<Outcome, React.ReactNode> = { correct: <Check className="size-3.5" aria-hidden />, wrong: <X className="size-3.5" aria-hidden />, skipped: <Minus className="size-3.5" aria-hidden /> };

/** The whole paper as a map, the patterns behind the lost marks, and every question with its solution. Filters combine: outcome, pattern, topic. */
export function QuestionExplorer({ items, groups }: { items: ReviewItem[]; groups: MissGroup[] }) {
  const [mapRef, seen] = useInView<HTMLDivElement>(0.2);
  const [filter, setFilter] = useState<"all" | Outcome>("all");
  const [miss, setMiss] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  // "Topics to revisit" (higher up the page) sends a topic here.
  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<{ topic?: string }>).detail?.topic;
      if (!t) return;
      setTopic(t); setMiss(null); setFilter("all");
      requestAnimationFrame(() => document.getElementById("questions")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    window.addEventListener("tcc:analysis-filter", on);
    return () => window.removeEventListener("tcc:analysis-filter", on);
  }, []);

  const counts = { all: items.length, wrong: items.filter((i) => i.outcome === "wrong").length, skipped: items.filter((i) => i.outcome === "skipped").length, correct: items.filter((i) => i.outcome === "correct").length };
  const activeGroup = groups.find((g) => g.kind === miss) ?? null;
  const shown = items.filter((i) => (activeGroup ? activeGroup.numbers.includes(i.number) : filter === "all" || i.outcome === filter) && (!topic || (i.topic ?? i.section) === topic) && (!topic || i.outcome !== "correct" || filter === "correct"));
  const sections = [...new Set(items.map((i) => i.section))];
  const clear = () => { setMiss(null); setTopic(null); setFilter("all"); };
  const jump = (n: number) => {
    clear(); setOpen(n);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`q-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" })));
  };

  return (
    <div className="flex flex-col gap-10">
      <div ref={mapRef}>
        <h3 className="font-display text-[17px] font-bold text-ink">Your paper at a glance</h3>
        <p className="mt-1 text-[13px] text-ink-muted">Every question, in order. Press one to open it and its solution.</p>
        <div className="mt-4 flex flex-col gap-5">
          {sections.map((sec, si) => (
            <div key={sec}>
              <p className="type-label mb-2.5 text-ink-faint">{sec}</p>
              <div className="flex flex-wrap gap-2">
                {items.filter((i) => i.section === sec).map((i, k) => (
                  <button key={i.number} type="button" onClick={() => jump(i.number)} aria-label={`Question ${i.number}: ${WORD[i.outcome]}`} title={`Q${i.number}: ${WORD[i.outcome]}, ${mmss(i.timeSec)}`}
                    className={clsx("tnum flex size-9 items-center justify-center rounded-full text-[12px] font-bold transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 motion-reduce:transition-none", DOT[i.outcome])}
                    style={{ transform: seen ? "scale(1)" : "scale(0.4)", opacity: seen ? 1 : 0, transitionDelay: `${si * 120 + k * 18}ms` }}>{i.number}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {groups.length > 0 && (
        <div>
          <h3 className="font-display text-[17px] font-bold text-ink">Why marks were lost</h3>
          <p className="mt-1 text-[13px] text-ink-muted">Press a pattern to see only those questions. These are guides, worked out from your timing and changed answers.</p>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.kind} className="border-b border-line-soft">
                <button type="button" onClick={() => { setMiss(miss === g.kind ? null : g.kind); setFilter("all"); setTopic(null); }} aria-pressed={miss === g.kind} className={clsx("flex w-full items-start gap-4 px-2 py-4 text-left transition-colors", miss === g.kind ? "bg-surface" : "hover:bg-surface")}>
                  <span className={clsx("tnum w-9 flex-none font-display text-[28px] font-bold leading-none", g.tone === "wrong" ? "text-oxblood" : "text-gold-deep")}>{g.numbers.length}</span>
                  <span className="min-w-0"><span className="block text-[13.5px] font-semibold text-ink">{g.title}</span><span className="mt-0.5 block text-[12px] leading-[1.55] text-ink-muted">{g.hint}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div id="questions" className="scroll-mt-32">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-[17px] font-bold text-ink">{activeGroup ? activeGroup.title : topic ? `Missed in ${topicLabel("", topic) ?? topic}` : "Every question, with the solution"}</h3>
          {activeGroup || topic
            ? <button type="button" onClick={clear} className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-card px-3 py-1.5 text-xs font-semibold text-ink-2 hover:border-ink"><X className="size-3.5" aria-hidden />Clear filter</button>
            : <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter questions">{(["all", "wrong", "skipped", "correct"] as const).map((f) => <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={clsx("rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none", filter === f ? "bg-ink text-white" : "border border-line bg-card text-ink-muted hover:border-ink")}>{f === "all" ? "All" : WORD[f]} <span className={filter === f ? "text-white/70" : "text-ink-faint"}>{counts[f]}</span></button>)}</div>}
        </div>
        <ul className="mt-4 flex flex-col">
          {shown.map((i) => {
            const isOpen = open === i.number;
            return (
              <li key={i.number} id={`q-${i.number}`} className="relative scroll-mt-32 border-b border-line-soft">
                <span aria-hidden className={clsx("absolute bottom-3 left-0 top-3 w-[3px] rounded-full", BAR[i.outcome])} />
                <button type="button" onClick={() => setOpen(isOpen ? null : i.number)} aria-expanded={isOpen} className="flex w-full items-center gap-3.5 py-4 pl-5 pr-1 text-left">
                  <span className="tnum w-8 flex-none font-display text-[18px] font-bold text-ink">{i.number}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium text-ink-body">{stripMarkup(i.stem).split("\n")[0].slice(0, 120)}</span><span className="mt-0.5 block text-[11.5px] text-ink-faint">{i.section}{topicLabel(i.section, i.topic) ? ` · ${topicLabel(i.section, i.topic)}` : ""} · {mmss(i.timeSec)}</span></span>
                  <span className={clsx("inline-flex flex-none items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", CHIP[i.outcome])}>{ICON[i.outcome]}{WORD[i.outcome]} {i.marksEarned > 0 ? `+${i.marksEarned}` : i.marksEarned < 0 ? i.marksEarned : ""}</span>
                  <ChevronDown aria-hidden className={clsx("size-4 flex-none text-ink-faint transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="mb-4 ml-5 rounded-2xl bg-surface px-5 py-5 text-[13.5px] leading-[1.7] text-ink-body">
                    {i.context?.lines?.map((l, k) => <p key={k} className={k === 0 ? "font-semibold" : ""}><RichText text={l} /></p>)}
                    {i.context?.table && <div className="my-2 overflow-x-auto"><table className="border-collapse text-[12.5px]"><tbody>{i.context.table.map((row, ri) => <tr key={ri}>{row.map((c, ci) => (ri === 0 ? <th key={ci} className="border border-line-strong bg-card px-2 py-1 text-left font-semibold"><RichText text={c} /></th> : <td key={ci} className="border border-line-strong px-2 py-1"><RichText text={c} /></td>))}</tr>)}</tbody></table></div>}
                    <p className="mt-1 whitespace-pre-wrap"><RichText text={i.stem} /></p>
                    {i.kind === "TITA" && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className={clsx("rounded-xl px-3.5 py-2.5", i.outcome === "correct" ? "bg-teal-tint" : i.outcome === "wrong" ? "bg-oxblood-tint" : "bg-card")}><p className="type-label text-ink-faint">Your answer</p><p className="tnum mt-0.5 text-[15px] font-bold">{i.answerText?.trim() || "Not answered"}</p></div>
                        <div className="rounded-xl bg-teal-tint px-3.5 py-2.5"><p className="type-label text-ink-faint">Correct answer</p><p className="tnum mt-0.5 text-[15px] font-bold text-teal">{i.correctText}</p></div>
                      </div>
                    )}
                    <ul className="mt-3 flex flex-col gap-1.5">
                      {i.options.map((o, oi) => {
                        const right = oi === i.correct, mine = oi === i.choice;
                        return <li key={oi} className={clsx("flex gap-2.5 rounded-xl px-3.5 py-2.5", right ? "bg-teal-tint" : mine ? "bg-oxblood-tint" : "bg-card")}><span className="font-semibold">{LET[oi]}.</span><span className="min-w-0 flex-1"><RichText text={o} /></span>{right && <span className="flex-none text-[11px] font-semibold text-teal">Correct answer</span>}{mine && !right && <span className="flex-none text-[11px] font-semibold text-oxblood">Your answer</span>}{mine && right && <span className="flex-none text-[11px] font-semibold text-teal">You chose this</span>}</li>;
                      })}
                    </ul>
                    {i.explanation && <div className="mt-4 border-l-2 border-gold pl-4"><p className="type-label text-gold-deep">How to solve it</p><p className="mt-1 whitespace-pre-wrap"><RichText text={i.explanation} /></p></div>}
                    <p className="mt-3 text-[12px] text-ink-faint">You spent {mmss(i.timeSec)} on this.{i.cohortPct !== null ? ` ${i.cohortPct}% of students who answered got it right.` : ""}</p>
                  </div>
                )}
              </li>
            );
          })}
          {shown.length === 0 && <li className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-[13px] text-ink-muted">Nothing here.</li>}
        </ul>
      </div>
    </div>
  );
}

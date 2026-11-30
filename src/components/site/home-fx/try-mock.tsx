"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, RotateCcw, SkipForward, X } from "lucide-react";
import { Count } from "@/components/mocks/analysis/count";
import { useInView } from "@/components/mocks/analysis/use-in-view";

/** Three original warm-up questions, written for this page. They are not from any paper. */
const QS = [
  { sec: "Quant", q: "A shopkeeper marks an item 25% above its cost and then gives a 20% discount. What is his profit percent?", opts: ["0%", "5%", "10%", "20%"], ans: 0, why: "Selling price = 1.25 × 0.8 = 1.00 of cost. A 25% markup followed by a 20% discount cancels out exactly, so the profit is 0%. The tempting wrong answer is 5%." },
  { sec: "Reasoning", q: "In a code, CAT is written as ECV (each letter moved two places forward). How is DOG written?", opts: ["FQI", "FPH", "EQH", "FQJ"], ans: 0, why: "D→F, O→Q, G→I. Every letter moves exactly two places forward, giving FQI." },
  { sec: "English", q: "Neither the teacher nor the students ___ aware of the change in the timetable.", opts: ["was", "were", "is", "has been"], ans: 1, why: "With 'neither… nor', the verb agrees with the noun nearest to it. 'Students' is plural, so the verb is 'were'." },
] as const;

type Pick = number | null;
const marks = (p: Pick, a: number) => (p === null ? 0 : p === a ? 1 : -0.25);

/** A real, tiny mock on the front page: answer three questions with the real marking, then see the kind of analysis every mock gives you. */
export function TryMock({ freeHref }: { freeHref: string }) {
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<Pick[]>([null, null, null]);
  const [secs, setSecs] = useState<number[]>([0, 0, 0]);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const tickRef = useRef(0);
  const [wrap, seen] = useInView<HTMLDivElement>(0.5);

  // the question clock: counts up for the question on screen, like the time-per-question the real analysis shows. It starts when the card is on screen.
  useEffect(() => {
    if (done || !seen) return;
    const t = setInterval(() => { tickRef.current += 1; setElapsed(tickRef.current); }, 1000);
    return () => clearInterval(t);
  }, [done, i, seen]);

  const next = (pick: Pick) => {
    const np = picks.map((p, k) => (k === i ? pick : p));
    const ns = secs.map((s, k) => (k === i ? tickRef.current : s));
    setPicks(np); setSecs(ns);
    tickRef.current = 0; setElapsed(0);
    if (i === QS.length - 1) setDone(true); else setI(i + 1);
  };
  const restart = () => { setI(0); setPicks([null, null, null]); setSecs([0, 0, 0]); setDone(false); tickRef.current = 0; setElapsed(0); };

  const score = picks.reduce<number>((s, p, k) => s + marks(p, QS[k].ans), 0);
  const right = picks.filter((p, k) => p === QS[k].ans).length;
  const wrong = picks.filter((p, k) => p !== null && p !== QS[k].ans).length;
  const skipped = picks.filter((p) => p === null).length;

  if (done) return <Result score={score} right={right} wrong={wrong} skipped={skipped} picks={picks} secs={secs} freeHref={freeHref} onAgain={restart} />;

  const q = QS[i];
  return (
    <div ref={wrap} className="overflow-hidden rounded-3xl bg-surface text-ink shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
      <div className="flex items-center justify-between bg-oxblood-deep px-5 py-3">
        <div className="flex gap-1.5">{QS.map((s, k) => <span key={s.sec} className={clsx("rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors", k === i ? "bg-white text-oxblood-deep" : picks[k] !== null ? "bg-teal text-white" : "bg-white/15 text-white/80")}>{s.sec}</span>)}</div>
        <span className="tnum rounded-md bg-black/25 px-2.5 py-1 text-[11px] font-bold text-white" aria-label="Seconds on this question">{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span>
      </div>
      <div key={i} className="animate-fade-up p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-faint">Question {i + 1} of {QS.length}</p>
        <p className="mt-2 text-[16.5px] font-semibold leading-[1.5]">{q.q}</p>
        <ul className="mt-5 grid gap-2.5">
          {q.opts.map((o, k) => (
            <li key={o}>
              <button type="button" onClick={() => next(k)} data-track="home_try_answer" className="group flex min-h-[52px] w-full items-center gap-3.5 rounded-xl border-2 border-line bg-white px-4 text-left text-[15px] font-medium text-ink transition hover:-translate-y-px hover:border-oxblood hover:bg-oxblood-tint hover:shadow-card active:scale-[0.99]">
                <span className="flex size-7 flex-none items-center justify-center rounded-full border border-line-strong text-[12px] font-bold text-ink-faint transition group-hover:border-oxblood group-hover:bg-oxblood group-hover:text-white">{"ABCD"[k]}</span>{o}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between text-[12px] text-ink-muted">
          <span>+1 right · −0.25 wrong · 0 skipped</span>
          <button type="button" onClick={() => next(null)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-semibold text-ink-2 hover:bg-line-soft"><SkipForward className="size-3.5" aria-hidden />Skip</button>
        </div>
      </div>
      <div className="flex gap-1 bg-line-soft p-1.5">{QS.map((s, k) => <span key={s.sec} className={clsx("h-1.5 flex-1 rounded-full transition-colors duration-500", k < i ? "bg-teal" : k === i ? "bg-oxblood" : "bg-line")} />)}</div>
    </div>
  );
}

function Result({ score, right, wrong, skipped, picks, secs, freeHref, onAgain }: { score: number; right: number; wrong: number; skipped: number; picks: Pick[]; secs: number[]; freeHref: string; onAgain: () => void }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.2);
  const pct = Math.max(0, score) / QS.length;
  const slow = secs.indexOf(Math.max(...secs));
  return (
    <div ref={ref} className="overflow-hidden rounded-3xl bg-surface text-ink shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
      <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-5">
          <div className="relative size-[112px] flex-none">
            <svg viewBox="0 0 120 120" className="size-full -rotate-90"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-line-soft)" strokeWidth="12" /><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-oxblood)" strokeWidth="12" strokeLinecap="round" strokeDasharray="314" strokeDashoffset={seen ? 314 * (1 - pct) : 314} className="transition-[stroke-dashoffset] duration-[1400ms] ease-out motion-reduce:transition-none" /></svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="tnum font-display text-[30px] font-bold leading-none"><Count value={score} decimals={2} /></span><span className="text-[11px] font-semibold text-ink-faint">out of {QS.length}</span></div>
          </div>
          <div className="min-w-0">
            <p className="type-eyebrow text-oxblood">Your mini analysis</p>
            <p className="mt-2 font-display text-[20px] font-bold leading-tight">{right} right, {wrong} wrong, {skipped} skipped</p>
            <p className="mt-1.5 text-[12.5px] leading-[1.55] text-ink-muted">{secs[slow] > 0 ? `Question ${slow + 1} took you the longest (${secs[slow]}s).` : "Marked with the real rules."} A full mock gives you this for every question.</p>
          </div>
        </div>
        <ul className="mt-5 grid gap-2">
          {QS.map((q, k) => {
            const p = picks[k], ok = p === q.ans;
            return (
              <li key={q.sec} className={clsx("rounded-xl border p-3.5", p === null ? "border-line bg-white" : ok ? "border-teal-line bg-teal-tint" : "border-oxblood-line bg-oxblood-tint")}>
                <div className="flex items-center gap-2.5">
                  <span className={clsx("flex size-6 flex-none items-center justify-center rounded-full text-white", p === null ? "bg-ink-faint" : ok ? "bg-teal" : "bg-oxblood")}>{p === null ? <SkipForward className="size-3" aria-hidden /> : ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />}</span>
                  <span className="text-[13px] font-bold">{q.sec}</span>
                  <span className="tnum ml-auto text-[12px] font-bold">{p === null ? "0" : ok ? "+1" : "−0.25"}</span>
                  <span className="tnum text-[11.5px] text-ink-muted">{secs[k]}s</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-[1.55] text-ink-2">{q.why}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={freeHref} data-track="home_try_cta" className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[15px] font-extrabold text-[#16130F] no-underline shadow-card hover:no-underline hover:brightness-105">Take the full free mock<ArrowRight className="size-4" aria-hidden /></Link>
          <button type="button" onClick={onAgain} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-ink-2 hover:bg-line-soft"><RotateCcw className="size-3.5" aria-hidden />Try again</button>
        </div>
      </div>
    </div>
  );
}

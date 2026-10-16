"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { Check } from "lucide-react";
import { PaletteShape, type PaletteState } from "@/components/mocks/exam-parts";

/**
 * A live, looping miniature of the real exam screen: the section clock counts down, an answer gets picked, Save & Next is pressed, the
 * question palette fills in and, when the section's time is up, the next section opens by itself. Decorative: it is a picture of
 * the product, not live data. Holds still for visitors who ask for reduced motion.
 */
const SECTIONS = ["VARC", "DILR", "QA"] as const;
const QUESTIONS = [
  { q: "Which of the following best captures the central argument of the passage?", o: ["Recent disruptions have permanently changed how managers hold stock", "Removing slack is rewarded because the costs of fragility are delayed and borne by others", "Just-in-time systems were a mistake firms are now correcting", "Firms should be required to hold stock like banks hold capital"], pick: 1 },
  { q: "The author's scepticism about 'reshoring' rests mainly on the belief that", o: ["moving production home is technically impossible", "once conditions calm down, buffers will again look too costly", "investors have always preferred large inventories", "governments will not permit larger stocks"], pick: 1 },
  { q: "Arjun, Bela and Chetan start a business with capitals in the ratio 3 : 4 : 5. After 4 months Arjun doubles his capital. Bela's share of ₹3,16,000 is", o: ["₹1,00,000", "₹92,000", "₹96,000", "₹1,05,333"], pick: 2 },
  { q: "How many units (in thousands) of brand R were sold in Indore?", o: [], pick: -1 },
];
const SEQ: PaletteState[] = ["answered", "answered", "marked", "answered", "notAnswered", "answered", "answeredMarked", "answered"];
const SECTION_SECONDS = 40 * 60;
const FRAMES_PER_Q = 3; // 0 read, 1 pick, 2 save and next

const hms = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function ExamDemo({ className }: { className?: string }) {
  const [frame, setFrame] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const hold = setTimeout(() => { setStill(true); setFrame(4); setElapsed(95); }, 0);
      return () => clearTimeout(hold);
    }
    const f = setInterval(() => setFrame((n) => n + 1), 1500);
    const t = setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => { clearInterval(f); clearInterval(t); };
  }, []);

  // One lap: four questions in VARC, then the section closes and DILR opens for a moment, then it starts over.
  const LAP = QUESTIONS.length * FRAMES_PER_Q + 3;
  const pos = frame % LAP;
  const switching = pos >= QUESTIONS.length * FRAMES_PER_Q;
  const qi = Math.min(QUESTIONS.length - 1, Math.floor(pos / FRAMES_PER_Q));
  const phase = pos % FRAMES_PER_Q;
  const q = QUESTIONS[switching ? QUESTIONS.length - 1 : qi];
  const section = switching ? 1 : qi >= 2 ? (qi === 2 ? 0 : 1) : 0;
  const left = Math.max(0, SECTION_SECONDS - 1 - (elapsed % SECTION_SECONDS));
  const palette: PaletteState[] = Array.from({ length: 12 }, (_, i) => {
    const done = switching ? QUESTIONS.length * 2 : qi * 2 + (phase === 2 ? 2 : 1);
    if (i < done) return SEQ[i % SEQ.length];
    if (i === done) return "notAnswered";
    return "notVisited";
  });
  const picked = !switching && phase >= 1 ? q.pick : -1;
  const saving = !switching && phase === 2;

  return (
    <div aria-hidden className={clsx("overflow-hidden rounded-xl border border-[#cfd6de] bg-white text-[#222] shadow-pop", className)} style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className="flex items-center justify-between bg-[#2f2f2f] px-3 py-2 text-[10.5px]"><span className="font-semibold text-[#e8e07a]">CAT 2026 Mock 4</span><span className="text-white/80">Tools ▾ · Accessibility · Magnifier</span></div>
      <div className="flex items-center justify-between border-b border-[#ddd] px-3 py-1 text-[9.5px] font-semibold text-[#444]">
        <span>Section {section + 1} of 3</span>
        <span className="flex items-center gap-3"><span className="font-normal text-[#777]">Exam time left : {hms(7200 - 1 - (elapsed % 7200))}</span><span className={clsx("tnum tabular-nums", left < 300 ? "text-[#d9261c]" : "text-[#d9261c]")}>Section time left : {clock(left)}</span></span>
      </div>
      <div className="flex border-b border-[#ddd] text-[10px] font-semibold">
        {SECTIONS.map((s, i) => (
          <span key={s} className={clsx("px-3 py-1.5 transition-colors duration-500", i === section ? "bg-[#2f6aa6] text-white" : i < section ? "bg-[#f1f1f1] text-[#9a9a9a]" : "text-[#2f6aa6]")}>{s}{i < section && <span className="ml-1.5 rounded bg-[#ddd] px-1 text-[8px] uppercase text-[#666]">closed</span>}</span>
        ))}
      </div>
      <div className="relative flex flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-3">
          <p className="text-[9.5px] font-bold text-[#b8431a]">Question Type: {q.o.length ? "MCQ" : "TITA"}</p>
          <p className="mt-2 text-[11px] font-bold">Question No. {switching ? 25 : qi + 1}.</p>
          <p className="mt-1.5 min-h-[40px] text-[10px] leading-[1.5]">{q.q}</p>
          {q.o.length ? q.o.map((o, i) => (
            <p key={o} className={clsx("mt-1.5 flex items-center gap-1.5 rounded px-1 py-0.5 text-[10px] transition-colors duration-300", picked === i && "bg-[#e4eefa]")}>
              <span className={clsx("flex size-2.5 flex-none items-center justify-center rounded-full border transition-colors duration-300", picked === i ? "border-[#2f6aa6] bg-[#2f6aa6]" : "border-[#888]")}>{picked === i && <span className="size-1 rounded-full bg-white" />}</span>{o}
            </p>
          )) : (
            <div className="mt-2.5 flex items-center gap-2"><span className="flex h-6 min-w-14 items-center rounded border border-[#999] px-2 text-[12px] font-semibold tracking-wide">{phase >= 1 ? "8" : ""}<span className={clsx("ml-0.5 h-3.5 w-px bg-[#222]", phase === 0 && "animate-pulse")} /></span><span className="text-[9px] text-[#666]">type the answer</span></div>
          )}
          <div className="mt-3 flex gap-1.5 text-[9px]"><span className="rounded border border-[#bbb] bg-[#f4f4f4] px-2 py-1">Mark for review and Next</span><span className="rounded border border-[#bbb] bg-[#f4f4f4] px-2 py-1">Clear Response</span><span className={clsx("rounded px-2 py-1 font-semibold text-white transition-all duration-300", saving ? "scale-95 bg-[#255d96] ring-2 ring-[#9ec3ea]" : "bg-[#3a78b8]")}>Save &amp; Next</span></div>
        </div>
        <div className="w-full flex-none border-t-2 border-[#222] bg-[#dcecf8] p-2.5 sm:w-[34%] sm:border-l-2 sm:border-t-0">
          <div className="grid grid-cols-4 gap-1.5">{palette.map((st, i) => <PaletteShape key={i} state={st} label={i + 1 + (switching ? 24 : 0)} size={26} />)}</div>
          <p className="mt-2.5 text-[8.5px] font-semibold text-[#333]">Answered · Not answered · Marked · Not visited</p>
        </div>
        {switching && (
          <div className="absolute inset-x-0 top-1 z-10 mx-auto w-[88%] animate-fade-up rounded bg-[#16222f] px-3 py-2 text-center text-[10px] font-semibold text-white shadow-xl"><Check className="mr-1 inline size-3 text-[#7fd47a]" />Time is up for VARC. DILR is now open.</div>
        )}
      </div>
      {still && <span className="sr-only">An animated example of the exam screen</span>}
    </div>
  );
}

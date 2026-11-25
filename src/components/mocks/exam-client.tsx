"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Accessibility, Calculator as CalcIcon, ChevronDown, ChevronLeft, ChevronRight, Info, Loader2, Maximize2, UserRound, ZoomIn } from "lucide-react";
import { nowMs } from "@/lib/datetime";
import { addTimeAction, advanceSectionAction, saveAnswerAction, startLastPartAction, submitExamAction, tabSwitchAction } from "@/app/exam/actions";
import { Calculator, Legend, PaletteShape, QContext, STATE_WORD, type PaletteState } from "@/components/mocks/exam-parts";
import { SectionDialog, SubmitDialog } from "@/components/mocks/submit-dialog";
import { RichText } from "@/components/mocks/rich-text";
import { imageIds } from "@/lib/rich";
import { useToast } from "@/components/ui/toast";

export interface ExamQuestion { id: string; number: number; stem: string; context: unknown; options: string[]; marks: number; negative: number; /** TITA = type in the answer. */ kind?: "MCQ" | "TITA" }
export interface ExamSection { id: string; name: string; questions: ExamQuestion[] }
export interface SavedState { choice: number | null; answer?: string | null; marked: boolean; visited: boolean }
interface Props { slug: string; attemptId: string | null; preview?: boolean; title: string; candidate: string; durationMin: number; /** Minutes per section for a sectional paper (CAT). Null: one clock for the whole paper. */ sectionMin?: number | null; /** XAT: minutes of the locked last part (General Knowledge). Part 1 is everything before it, switched freely on one clock. */ lastPartMin?: number | null; /** Milliseconds until that last part opens by itself (0 or less: it is open). */ part2InMs?: number; /** XAT scoring note for the submit pop-up. */ skipNote?: string; remainingMs: number; sections: ExamSection[]; saved: Record<string, SavedState> }

const LETTERS = ["a", "b", "c", "d", "e"];
const hasAnswer = (s: SavedState | undefined) => Boolean(s && (s.choice !== null || (s.answer ?? "").trim() !== ""));
const clock = (s: number) => `${String(Math.floor(Math.max(0, s) / 3600)).padStart(2, "0") === "00" ? "" : String(Math.floor(s / 3600)) + ":"}${String(Math.floor((Math.max(0, s) % 3600) / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

/** The on-screen number pad of a type-in-the-answer question, like the real CAT. Typing on the keyboard works too. */
function Keypad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "-"];
  return (
    <div className="mt-3 inline-grid grid-cols-3 gap-1.5" role="group" aria-label="Number pad">
      {keys.map((k) => <button key={k} type="button" onClick={() => onChange((value + k).slice(0, 20))} className="h-11 w-14 rounded border border-[#bbb] bg-[#f4f4f4] text-[17px] font-semibold text-[#222] hover:bg-[#e8e8e8]">{k}</button>)}
      <button type="button" onClick={() => onChange(value.slice(0, -1))} className="h-11 rounded border border-[#bbb] bg-[#f4f4f4] text-[13px] font-semibold text-[#222] hover:bg-[#e8e8e8]" aria-label="Backspace">⌫</button>
      <button type="button" onClick={() => onChange("")} className="col-span-2 h-11 rounded border border-[#bbb] bg-[#f4f4f4] text-[13px] font-semibold text-[#222] hover:bg-[#e8e8e8]">Clear</button>
    </div>
  );
}

/** The exam screen, laid out like the real computer-based test: section tabs, question palette, Save & Next, a server-side clock. A sectional paper (CAT) opens one section at a time on its own clock. */
export function ExamClient({ attemptId, preview = false, title, candidate, sectionMin = null, lastPartMin = null, part2InMs = 0, skipNote, remainingMs, sections, saved }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [states, setStates] = useState<Record<string, SavedState>>(saved);
  // A sectional paper (CAT) runs each section on its own clock, in order. The admin's preview shows every section freely.
  const sectional = Boolean(sectionMin) && !preview;
  const secMs = (sectionMin ?? 0) * 60_000;
  // A two-part paper (XAT): Part 1 is every section but the last, on one clock; the last (General Knowledge) is locked until Part 1 ends or the student goes on.
  const parted = Boolean(lastPartMin) && !preview;
  const gk = sections.length - 1;
  const [endAt, setEndAt] = useState(() => nowMs() + remainingMs);
  const [part2At, setPart2At] = useState(() => nowMs() + part2InMs);
  const [phase2, setPhase2] = useState(() => parted && part2InMs <= 0);
  /** When section i closes: the paper's end, minus the sections still to come. */
  const sectionEnd = useCallback((i: number) => endAt - (sections.length - 1 - i) * secMs, [sections.length, secMs, endAt]);
  const openAt = (now: number) => { if (!sectional) return 0; for (let i = 0; i < sections.length - 1; i++) if (now < sectionEnd(i)) return i; return sections.length - 1; };
  const [open, setOpen] = useState(() => openAt(nowMs()));
  const [pos, setPos] = useState(() => ({ s: parted && part2InMs <= 0 ? sections.length - 1 : openAt(nowMs()), q: 0 }));
  /** Whether a section can be entered right now. */
  const enterable = (i: number) => (parted ? (phase2 ? i === gk : i !== gk) : sectional ? i === open : true);
  const sec = sections[pos.s];
  const question = sec.questions[pos.q];
  const isTita = question.kind === "TITA";
  const [draft, setDraft] = useState<number | null>(saved[question.id]?.choice ?? null);
  const [typed, setTyped] = useState<string>(saved[question.id]?.answer ?? "");
  const [notice, setNotice] = useState<string | null>(null);
  const [left, setLeft] = useState(() => Math.ceil((sectional ? sectionEnd(openAt(nowMs())) - nowMs() : parted && part2InMs > 0 ? part2InMs : remainingMs) / 1000));
  const [totalLeft, setTotalLeft] = useState(Math.ceil(remainingMs / 1000));
  const shownAt = useRef(nowMs());
  const [palette, setPalette] = useState(true);
  const [tools, setTools] = useState(false);
  const [access, setAccess] = useState(false);
  const [calc, setCalc] = useState(false);
  const [magnify, setMagnify] = useState(false);
  const [fontStep, setFontStep] = useState(0);
  const [contrast, setContrast] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [confirmPart1, setConfirmPart1] = useState(false);
  const [closing, setClosing] = useState<null | "time" | "manual">(null);
  const submitting = useRef(false);
  const allowLeave = useRef(false);
  const [fullscreen, setFullscreen] = useState(true);
  const flat = useMemo(() => sections.flatMap((s, si) => s.questions.map((q, qi) => ({ q, si, qi }))), [sections]);

  const stateOf = useCallback((id: string, visitedNow = false): PaletteState => {
    const s = states[id];
    if (!s) return visitedNow ? "notAnswered" : "notVisited";
    if (!s.visited && !visitedNow) return "notVisited";
    if (hasAnswer(s) && s.marked) return "answeredMarked";
    if (hasAnswer(s)) return "answered";
    if (s.marked) return "marked";
    return "notAnswered";
  }, [states]);

  // A question counts as visited the moment it is on screen.
  const visitedNow = question.id;
  const palStates = useMemo(() => Object.fromEntries(flat.map(({ q }) => [q.id, stateOf(q.id, q.id === visitedNow)])), [flat, stateOf, visitedNow]);
  const secCounts = (sIdx: number) => { const c: Record<PaletteState, number> = { notVisited: 0, notAnswered: 0, answered: 0, marked: 0, answeredMarked: 0 }; for (const q of sections[sIdx].questions) c[palStates[q.id]]++; return c; };

  // Seconds spent on the question on screen since it appeared (or since the last time they were counted).
  const takeTime = useCallback(() => { const t = nowMs(); const d = Math.round((t - shownAt.current) / 1000); shownAt.current = t; return Math.max(0, Math.min(900, d)); }, []);
  const report = useCallback((p: Promise<{ ok: boolean; error?: string }>) => { void p.then((r) => { if (!r.ok && r.error) toast.error(r.error); }).catch(() => toast.error("Couldn't reach the server. Check your connection; your answers are saved on this page.")); }, [toast]);

  const markVisited = (id: string) => setStates((m) => (m[id]?.visited ? m : { ...m, [id]: { choice: m[id]?.choice ?? null, answer: m[id]?.answer ?? null, marked: m[id]?.marked ?? false, visited: true } }));

  const go = useCallback((s: number, q: number) => {
    if (!enterable(s)) return; // a closed or not-yet-open section can't be entered
    // Leaving a question without saving: the answer you picked but didn't save is dropped, exactly as in the real exam.
    if (!preview && attemptId) { const d = takeTime(); if (d > 0) report(addTimeAction(attemptId, question.id, d)); } else takeTime();
    markVisited(question.id);
    const target = sections[s].questions[q];
    setPos({ s, q });
    setDraft(states[target.id]?.choice ?? null);
    setTyped(states[target.id]?.answer ?? "");
    markVisited(target.id);
  }, [preview, attemptId, takeTime, report, question.id, sections, states, sectional, open, parted, phase2]); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (mark: boolean) => {
    const d = takeTime();
    const choice = isTita ? null : draft;
    const answer = isTita ? (typed.trim() || null) : null;
    setStates((m) => ({ ...m, [question.id]: { choice, answer, marked: mark, visited: true } }));
    if (!preview && attemptId) report(saveAnswerAction(attemptId, { questionId: question.id, choice, answerText: answer, marked: mark, timeSecDelta: d }));
    const lastOfAll = pos.s === sections.length - 1 && pos.q === sec.questions.length - 1;
    const lastOfSection = pos.q === sec.questions.length - 1;
    if (!lastOfAll && !(sectional && lastOfSection) && !(parted && !phase2 && pos.s === gk - 1 && lastOfSection)) {
      const ns = pos.q + 1 < sec.questions.length ? { s: pos.s, q: pos.q + 1 } : { s: pos.s + 1, q: 0 };
      const target = sections[ns.s].questions[ns.q];
      setPos(ns); setDraft(states[target.id]?.choice ?? null); setTyped(states[target.id]?.answer ?? ""); markVisited(target.id);
    }
  };

  const clear = () => {
    const d = takeTime();
    setDraft(null); setTyped("");
    setStates((m) => ({ ...m, [question.id]: { choice: null, answer: null, marked: false, visited: true } }));
    if (!preview && attemptId) report(saveAnswerAction(attemptId, { questionId: question.id, choice: null, answerText: null, marked: false, timeSecDelta: d }));
  };

  // After the paper is in: leave full screen, close this tab and send the tab that opened it to the analysis. If this tab wasn't
  // opened from the portal (a link in an email, say), it simply moves on to the analysis itself.
  const finish = useCallback((id: string) => {
    const url = `/student/mocks/${id}`;
    allowLeave.current = true;
    try { if (document.fullscreenElement) void document.exitFullscreen(); } catch { /* not in full screen */ }
    try {
      const op = window.opener as Window | null;
      if (op && !op.closed && op.location.origin === window.location.origin) {
        op.location.href = url;
        op.focus();
        window.close();
        setTimeout(() => router.replace(url), 600); // still here: the browser refused to close it
        return;
      }
    } catch { /* cross-origin opener: fall through */ }
    router.replace(url);
  }, [router]);

  const doSubmit = useCallback(async (reason: "time" | "manual") => {
    if (submitting.current) return;
    submitting.current = true;
    setClosing(reason); setConfirm(false); setConfirmPart1(false);
    if (preview || !attemptId) { allowLeave.current = true; try { if (document.fullscreenElement) void document.exitFullscreen(); } catch { /* ignore */ } toast.info("Preview only: nothing was saved or scored."); router.replace("/admin/mocks"); return; }
    try { const d = takeTime(); if (d > 0) await addTimeAction(attemptId, question.id, d); } catch { /* the deadline may have passed; the save is best-effort */ }
    const r = await submitExamAction(attemptId);
    if (r.ok) finish(attemptId);
    else { submitting.current = false; setClosing(null); toast.error(r.error); }
  }, [preview, attemptId, router, toast, takeTime, question.id, finish]);

  // The clock mirrors a deadline the server set. At zero the paper is submitted for you.
  const submitRef = useRef(doSubmit);
  useEffect(() => { submitRef.current = doSubmit; }, [doSubmit]);
  // A sectional paper also moves to the next section by itself when the open section's time is over.
  const [confirmSection, setConfirmSection] = useState(false);
  const [movingOn, setMovingOn] = useState(false);
  const advance = useRef<(msg?: string) => void>(() => undefined);
  useEffect(() => {
    advance.current = (msg?: string) => {
      if (attemptId && !preview) { const d = takeTime(); if (d > 0) report(addTimeAction(attemptId, question.id, d)); } else takeTime();
      const next = open + 1;
      setNotice(msg ?? `Time is up for ${sections[open].name}. ${sections[next].name} is now open.`);
      setOpen(next); setPos({ s: next, q: 0 });
      const target = sections[next].questions[0];
      setDraft(states[target.id]?.choice ?? null); setTyped(states[target.id]?.answer ?? "");
      markVisited(target.id);
      setInfo(null); setConfirm(false); setConfirmSection(false);
    };
  });
  // XAT: Part 1 closes (by time, or because the student chose to go on) and General Knowledge opens.
  const toPart2 = useRef<(msg: string) => void>(() => undefined);
  useEffect(() => {
    toPart2.current = (msg: string) => {
      if (attemptId && !preview) { const d = takeTime(); if (d > 0) report(addTimeAction(attemptId, question.id, d)); } else takeTime();
      setNotice(msg);
      setPhase2(true); setPos({ s: gk, q: 0 });
      const target = sections[gk].questions[0];
      setDraft(states[target.id]?.choice ?? null); setTyped(states[target.id]?.answer ?? "");
      markVisited(target.id);
      setInfo(null); setConfirm(false); setConfirmPart1(false);
    };
  });
  // CAT: submit the open section early. It closes for good and the next one opens now with its own full time.
  const submitSection = async () => {
    if (!attemptId || movingOn || open >= sections.length - 1) return;
    setMovingOn(true);
    const d = takeTime(); if (d > 0) { try { await addTimeAction(attemptId, question.id, d); } catch { /* best effort */ } }
    const r = await advanceSectionAction(attemptId);
    setMovingOn(false);
    if (!r.ok) { toast.error(r.error); setConfirmSection(false); return; }
    setEndAt(nowMs() + r.remainingMs);
    advance.current(`You submitted ${sections[open].name}. ${sections[open + 1].name} is now open for ${sectionMin} minutes.`);
  };
  const [goingOn, setGoingOn] = useState(false);
  const goToGk = async () => {
    if (!attemptId || goingOn) return;
    setGoingOn(true);
    const d = takeTime(); if (d > 0) { try { await addTimeAction(attemptId, question.id, d); } catch { /* best effort */ } }
    const r = await startLastPartAction(attemptId);
    setGoingOn(false);
    if (!r.ok) { toast.error(r.error); return; }
    const now = nowMs();
    setEndAt(now + r.remainingMs); setPart2At(now);
    toPart2.current(`Part 1 is closed. ${sections[gk].name} is open for ${lastPartMin} minutes.`);
  };
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    const t = setInterval(() => {
      const now = nowMs();
      const rem = Math.max(0, Math.ceil((endAt - now) / 1000));
      setTotalLeft(rem);
      if (parted) {
        if (!phase2 && now >= part2At) { toPart2.current(`Time is up for Part 1. ${sections[gk].name} is now open for ${lastPartMin} minutes. You can submit at any time.`); return; }
        setLeft(phase2 ? rem : Math.max(0, Math.ceil((part2At - now) / 1000)));
      } else if (sectional) {
        if (open < sections.length - 1 && now >= sectionEnd(open)) { advance.current(); return; }
        setLeft(Math.max(0, Math.ceil((sectionEnd(open) - now) / 1000)));
      } else setLeft(rem);
      if (rem <= 0 && !preview) void submitRef.current("time");
    }, 500);
    return () => clearInterval(t);
  }, [preview, sectional, open, sections.length, sectionEnd, endAt, parted, phase2, part2At, gk, lastPartMin, sections]);

  // Leaving the tab is counted (and shown to the student). The paper is not locked.
  useEffect(() => {
    if (preview || !attemptId) return;
    const onHide = () => { if (document.visibilityState === "hidden") { void tabSwitchAction(attemptId); } };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [preview, attemptId]);
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();
    document.addEventListener("contextmenu", block); document.addEventListener("copy", block); document.addEventListener("cut", block); document.addEventListener("dragstart", block);
    const warn = (e: BeforeUnloadEvent) => { if (!allowLeave.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => { document.removeEventListener("contextmenu", block); document.removeEventListener("copy", block); document.removeEventListener("cut", block); document.removeEventListener("dragstart", block); window.removeEventListener("beforeunload", warn); };
  }, []);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const goFullscreen = () => { void document.documentElement.requestFullscreen?.().catch(() => toast.info("Your browser didn't allow full screen. You can carry on in this window.")); };

  // The paper's pictures are fetched once the exam opens, so none of them pops in half-way through a question.
  useEffect(() => {
    const ids = new Set<string>();
    for (const sec of sections) for (const q of sec.questions) {
      const ctx = q.context as { lines?: string[]; table?: string[][] | null } | null;
      for (const t of [q.stem, ...q.options, ...(ctx?.lines ?? []), ...(ctx?.table?.flat() ?? [])]) for (const id of imageIds(t)) ids.add(id);
    }
    for (const id of ids) { const img = new window.Image(); img.src = `/api/mock-images/${id}`; }
  }, [sections]);

  const urgent = left <= 300;
  const fs = 16 + fontStep * 2 + (magnify ? 4 : 0);

  return (
    <div className={clsx("fixed inset-0 z-50 flex select-none flex-col text-[#222]", contrast ? "bg-black" : "bg-white")} style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      {/* top bar */}
      <header className="flex flex-none items-center justify-between gap-3 bg-[#2f2f2f] px-4 py-2.5 text-white">
        <h1 className="min-w-0 truncate text-[15px] font-semibold text-[#e8e07a]">{title}{preview && <span className="ml-2 rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">PREVIEW</span>}</h1>
        <div className="flex flex-none items-center gap-2 text-[13px]">
          <div className="relative">
            <button type="button" onClick={() => { setTools((v) => !v); setAccess(false); }} className="flex items-center gap-1.5 rounded border border-white/30 bg-white/10 px-3 py-1.5 hover:bg-white/20" aria-expanded={tools}><CalcIcon className="size-3.5" aria-hidden />Tools<ChevronDown className="size-3.5" aria-hidden /></button>
            {tools && <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded border border-[#bbb] bg-white py-1 text-[#222] shadow-xl"><button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#eef3f9]" onClick={() => { setCalc((v) => !v); setTools(false); }}>Calculator</button></div>}
          </div>
          <div className="relative">
            <button type="button" onClick={() => { setAccess((v) => !v); setTools(false); }} className="flex items-center gap-1.5 hover:text-white" aria-expanded={access}><Accessibility className="size-4 text-[#7fd47a]" aria-hidden /><span className="hidden sm:inline">Accessibility</span></button>
            {access && (
              <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded border border-[#bbb] bg-white p-3 text-[13px] text-[#222] shadow-xl">
                <p className="mb-2 font-semibold">Text size</p>
                <div className="flex gap-1.5">{[["A−", -1], ["A", 0], ["A+", 1], ["A++", 2]].map(([l, v]) => <button key={l as string} type="button" onClick={() => setFontStep(v as number)} className={clsx("flex-1 rounded border px-2 py-1.5", fontStep === v ? "border-[#3a78b8] bg-[#e4eefa]" : "border-[#ccc]")}>{l}</button>)}</div>
                <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={contrast} onChange={(e) => setContrast(e.target.checked)} />High contrast</label>
              </div>
            )}
          </div>
          <button type="button" onClick={() => setMagnify((v) => !v)} aria-pressed={magnify} className={clsx("flex items-center gap-1.5", magnify ? "text-[#ffd86b]" : "hover:text-white")}><ZoomIn className="size-4 text-[#f5b73b]" aria-hidden /><span className="hidden sm:inline">Screen Magnifier</span></button>
        </div>
      </header>

      {!fullscreen && (
        <div className="flex flex-none items-center justify-center gap-3 bg-[#fff4d6] px-4 py-1.5 text-[12.5px] text-[#6b4a05]">
          <span>This exam runs best in full screen.</span>
          <button type="button" onClick={goFullscreen} className="inline-flex items-center gap-1.5 rounded bg-[#3a78b8] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#2f6aa6]"><Maximize2 className="size-3.5" aria-hidden />Enter full screen</button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* question area */}
        <main className={clsx("flex min-w-0 flex-1 flex-col", contrast && "bg-black text-[#ffe600]")}>
          <div className="flex flex-none items-center justify-between border-b border-[#ddd] px-4 py-1.5 text-[13px]"><span className="font-semibold text-[#444]">{parted ? `Part ${phase2 ? 2 : 1} of 2` : sectional ? `Section ${open + 1} of ${sections.length}` : "Section"}</span><span className="flex items-center gap-4">{(sectional || parted) && <span className="text-[12px] text-[#666]">Exam time left : {clock(totalLeft)}</span>}<span className={clsx("font-semibold", urgent ? "text-[#d9261c]" : "text-[#222]")} role="timer" aria-live="off">{parted ? (phase2 ? `${sections[gk].name} time left` : "Part 1 time left") : sectional ? "Section time left" : "Time Left"} : {clock(left)}</span></span></div>
          <nav className="flex flex-none gap-0 overflow-x-auto border-b border-[#ddd] bg-white" aria-label="Sections">
            {sections.map((s, i) => (
              <div key={s.id} className="relative flex-none">
                <button type="button" disabled={!enterable(i)} aria-disabled={!enterable(i)} onClick={() => go(i, 0)} className={clsx("flex items-center gap-2 border-r border-[#e5e5e5] px-4 py-2.5 text-[14px] font-semibold", i === pos.s ? "bg-[#3a78b8] text-white" : !enterable(i) ? "cursor-not-allowed bg-[#f1f1f1] text-[#9a9a9a]" : "bg-white text-[#2f6aa6] hover:bg-[#f0f6fc]")}>{s.name}{((sectional && i < open) || (parted && phase2 && i !== gk)) && <span className="rounded bg-[#ddd] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#666]">Closed</span>}{parted && !phase2 && i === gk && <span className="rounded bg-[#ddd] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#666]">Part 2</span>}
                  <span role="button" tabIndex={0} aria-label={`About ${s.name}`} onClick={(e) => { e.stopPropagation(); setInfo((v) => (v === s.id ? null : s.id)); }} onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); setInfo((v) => (v === s.id ? null : s.id)); } }} className={clsx("flex size-5 items-center justify-center rounded-full", i === pos.s ? "bg-white/25" : "bg-[#3a78b8] text-white")}><Info className="size-3.5" aria-hidden /></span>
                </button>
                {info === s.id && <div className="absolute left-0 top-full z-30 mt-1 w-60 rounded border border-[#bbb] bg-white p-3 text-[12.5px] leading-[1.5] text-[#222] shadow-xl">{s.name}<br />{s.questions.length} questions · {s.questions.reduce((n, q) => n + q.marks, 0)} marks<br />Negative marking: {[...new Set(s.questions.map((q) => `${q.kind === "TITA" ? "type-in" : "MCQ"} ${q.negative ? `−${q.negative}` : "none"}`))].join(", ")}</div>}
              </div>
            ))}
          </nav>
          <div className="flex flex-none flex-wrap items-center justify-between gap-2 border-b border-[#eee] px-4 py-2 text-[13px]"><span className="font-bold text-[#e0562d]">Question Type: {isTita ? "TITA" : "MCQ"}</span><span>Mark/s: <b className="text-[#2f9b3f]">{question.marks.toFixed(2)}</b> | Negative Mark/s: <b className="text-[#d9261c]">{question.negative.toFixed(2)}</b></span></div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3" style={{ fontSize: fs }}>
            <h2 className="mb-3 text-[1.1em] font-bold">Question No. {question.number}.</h2>
            <QContext context={question.context} />
            <p className="whitespace-pre-wrap leading-[1.6]"><RichText text={question.stem} /></p>
            {isTita ? (
              <div className="mt-5">
                <label htmlFor={`tita-${question.id}`} className="block font-semibold">Type your answer in the box</label>
                <input id={`tita-${question.id}`} value={typed} inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={20} onChange={(e) => setTyped(e.target.value.replace(/[^\d.,\-+\u2212]/g, ""))} className="mt-2 block h-12 w-64 select-text rounded border border-[#999] bg-white px-3 text-[20px] tracking-wide text-[#111] focus:border-[#3a78b8] focus:outline-none" placeholder="e.g. 36" />
                <Keypad value={typed} onChange={setTyped} />
              </div>
            ) : (
            <fieldset className="mt-5">
              <legend className="sr-only">Choose one option</legend>
              <div className="flex flex-col gap-3.5">
                {question.options.map((o, i) => (
                  <label key={i} className="flex cursor-pointer items-start gap-3 leading-[1.5]">
                    <input type="radio" name={`q-${question.id}`} checked={draft === i} onChange={() => setDraft(i)} className="mt-[5px] size-4 accent-[#3a78b8]" />
                    <span className="whitespace-pre-wrap"><span className="sr-only">Option {LETTERS[i]}: </span><RichText text={o} /></span>
                  </label>
                ))}
              </div>
            </fieldset>
            )}
          </div>

          <footer className="flex flex-none flex-wrap items-center justify-between gap-2 border-t border-[#ddd] bg-white px-4 py-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => commit(true)} className="rounded border border-[#bbb] bg-[#f4f4f4] px-4 py-2.5 text-[14px] text-[#222] hover:bg-[#e8e8e8]">Mark for review and Next</button>
              <button type="button" onClick={clear} className="rounded border border-[#bbb] bg-[#f4f4f4] px-4 py-2.5 text-[14px] text-[#222] hover:bg-[#e8e8e8]">Clear Response</button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => commit(false)} className="rounded bg-[#3a78b8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#2f6aa6]">Save &amp; Next</button>
              {parted && !phase2 && <button type="button" onClick={() => setConfirmPart1(true)} className="rounded border border-[#3a78b8] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#2f6aa6] hover:bg-[#eef4fb]">Submit Part 1</button>}
              {(!sectional || parted || open === sections.length - 1) ? <button type="button" onClick={() => setConfirm(true)} className="rounded bg-[#3a78b8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#2f6aa6]">Submit Exam</button> : <button type="button" onClick={() => setConfirmSection(true)} className="rounded border border-[#3a78b8] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#2f6aa6] hover:bg-[#eef4fb]">Submit Section</button>}
            </div>
          </footer>
        </main>

        {/* palette */}
        <aside className={clsx("relative flex-none border-l-2 border-[#1f1f1f] bg-white transition-[width]", palette ? "w-[320px] max-w-[46vw]" : "w-0 border-l-0")}>
          <button type="button" onClick={() => setPalette((v) => !v)} aria-label={palette ? "Hide question palette" : "Show question palette"} className="absolute -left-5 top-1/2 z-10 flex h-14 w-5 -translate-y-1/2 items-center justify-center rounded-l bg-[#222] text-white">{palette ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}</button>
          {palette && (
            <div className="flex h-full flex-col overflow-y-auto">
              <div className="flex items-center gap-3 border-b border-[#e3e3e3] px-3 py-3"><span className="flex size-12 flex-none items-center justify-center rounded bg-[#e4ecf4] text-[#4a6a8a]"><UserRound className="size-7" aria-hidden /></span><span className="min-w-0 break-words text-[15px] font-bold leading-[1.25] text-[#2f6aa6]">{candidate}</span></div>
              <div className="border-b border-[#e3e3e3] px-3 py-3"><Legend counts={secCounts(pos.s)} /></div>
              <div className="bg-[#3a78b8] px-3 py-2 text-[14px] font-semibold text-white">{sec.name}</div>
              <div className="flex-1 bg-[#dcecf8] px-3 pb-4 pt-2">
                <p className="mb-2 text-[13px] font-semibold text-[#333]">Choose a question</p>
                <div className="grid grid-cols-4 gap-2.5">
                  {sec.questions.map((q, i) => <PaletteShape key={q.id} state={palStates[q.id]} label={q.number} current={i === pos.q} onClick={() => go(pos.s, i)} />)}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {notice && <div className="fixed left-1/2 top-16 z-[55] -translate-x-1/2 rounded-lg bg-[#16222f] px-5 py-3 text-[14px] font-semibold text-white shadow-2xl" role="alert">{notice}</div>}
      {calc && <Calculator onClose={() => setCalc(false)} />}
      <SubmitDialog open={confirm} onClose={() => setConfirm(false)} busy={closing !== null} onSubmit={() => void doSubmit("manual")} timeLeft={clock(totalLeft)} secondsLeft={totalLeft}
        skipNote={parted && !phase2 ? skipNote : undefined}
        sections={sections.flatMap((s, i) => (parted && !enterable(i) ? [] : [(() => { const c = secCounts(i); return { name: s.name, total: s.questions.length, answered: c.answered + c.answeredMarked, marked: c.marked, notAnswered: c.notAnswered, notVisited: c.notVisited }; })()]))} />
      <SubmitDialog open={confirmPart1} onClose={() => setConfirmPart1(false)} busy={closing !== null} onSubmit={() => void doSubmit("manual")} timeLeft={clock(totalLeft)} secondsLeft={totalLeft}
        skipNote={skipNote} gk={parted && !phase2 && lastPartMin ? { name: sections[gk].name, minutes: lastPartMin, busy: goingOn, onGo: () => void goToGk() } : undefined}
        sections={sections.flatMap((s, i) => (parted && !enterable(i) ? [] : [(() => { const c = secCounts(i); return { name: s.name, total: s.questions.length, answered: c.answered + c.answeredMarked, marked: c.marked, notAnswered: c.notAnswered, notVisited: c.notVisited }; })()]))} />
      {sectional && open < sections.length - 1 && (
        <SectionDialog open={confirmSection} onClose={() => setConfirmSection(false)} busy={movingOn} onConfirm={() => void submitSection()} minutes={sectionMin ?? 0}
          section={(() => { const c = secCounts(open); return { name: sections[open].name, total: sections[open].questions.length, answered: c.answered + c.answeredMarked, marked: c.marked, notAnswered: c.notAnswered, notVisited: c.notVisited }; })()}
          nextName={sections[open + 1].name} timeLeft={clock(left)} />
      )}
      {closing !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#16222f]/85 text-white backdrop-blur-sm" role="status">
          <div className="text-center"><Loader2 className="mx-auto size-9 animate-spin text-[#8fc1ee]" aria-hidden /><p className="mt-4 text-xl font-bold">{closing === "time" ? "Time's up" : "Submitting your paper"}</p><p className="mt-1.5 text-sm text-white/75">{preview ? "Closing the preview…" : "Scoring it and opening your analysis…"}</p></div>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{STATE_WORD[palStates[question.id]]}</span>
    </div>
  );
}

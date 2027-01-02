"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mic, RotateCcw, Shuffle, Square, Timer, Video } from "lucide-react";
import { ANSWER_SECONDS, PRACTICE_SETS, SELF_CHECKS, THINK_SECONDS } from "@/lib/practice";

const chip = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold ring-1 transition";
const off = "bg-white/5 text-dark-soft ring-white/15 hover:bg-white/10 hover:text-surface";
const on = "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] ring-white/30";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** One question at a time, a timer, and an optional recording that never leaves this device. */
export function PracticeRoom() {
  const [setId, setSetId] = useState<string>(PRACTICE_SETS[0].id);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"idle" | "think" | "answer">("idle");
  const [left, setLeft] = useState(THINK_SECONDS);
  const [camera, setCamera] = useState(true);
  const [recording, setRecording] = useState(false);
  const [clip, setClip] = useState<{ url: string; video: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const recorder = useRef<MediaRecorder | null>(null);
  const live = useRef<HTMLVideoElement>(null);
  const set = PRACTICE_SETS.find((s) => s.id === setId) ?? PRACTICE_SETS[0];
  const question = set.questions[index % set.questions.length];

  useEffect(() => {
    if (phase === "idle") return;
    const end = Date.now() + (phase === "think" ? THINK_SECONDS : ANSWER_SECONDS) * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(t); if (phase === "think") { setPhase("answer"); setLeft(ANSWER_SECONDS); } else setPhase("idle"); }
    }, 250);
    return () => clearInterval(t);
  }, [phase]);

  // Release the camera if the visitor leaves mid-recording, and free the last clip.
  useEffect(() => () => { recorder.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url); }, [clip]);

  function fresh() {
    setPhase("idle"); setLeft(THINK_SECONDS); setClip(null); setChecks([]); setError(null);
  }
  function next(nextSet = setId) {
    if (recording) stop();
    setIndex((i) => (nextSet === setId ? i + 1 + Math.floor(Math.random() * (set.questions.length - 1)) : 0));
    setSetId(nextSet);
    fresh();
  }

  async function record() {
    setError(null); setClip(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setError("This browser can't record. The questions and timer still work.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: camera });
      const parts: Blob[] = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (live.current) live.current.srcObject = null;
        setClip({ url: URL.createObjectURL(new Blob(parts, { type: r.mimeType })), video: camera });
        setRecording(false);
      };
      recorder.current = r;
      r.start();
      setRecording(true);
      if (camera && live.current) { live.current.srcObject = stream; void live.current.play().catch(() => {}); }
      setPhase("answer"); setLeft(ANSWER_SECONDS);
    } catch {
      setError("We couldn't use your camera or microphone. Allow access in the browser, or practise without recording.");
    }
  }
  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
    setPhase("idle");
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Question type" className="flex flex-wrap justify-center gap-2">
        {PRACTICE_SETS.map((s) => <button key={s.id} type="button" aria-pressed={s.id === setId} onClick={() => next(s.id)} className={`${chip} ${s.id === setId ? on : off}`}>{s.label}</button>)}
      </div>

      <div className="glass-dark rounded-3xl p-6 text-center ring-1 ring-gold/30 sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">{set.label}</p>
        <p aria-live="polite" className="mx-auto mt-4 max-w-[30ch] text-balance font-display text-[26px] font-bold leading-[1.25] text-surface sm:text-[34px]">{question}</p>
        <div className="mt-7 flex flex-col items-center gap-1">
          <p className="tnum font-display text-[52px] font-extrabold leading-none text-surface" role="timer">{clock(left)}</p>
          <p className="text-[12px] font-semibold text-dark-muted">{phase === "think" ? "Think" : phase === "answer" ? "Answer" : "Press start when ready"}</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {!recording && phase === "idle" && <button type="button" onClick={() => { setLeft(THINK_SECONDS); setPhase("think"); }} className={`${chip} ${on}`}><Timer className="size-4" aria-hidden />Start 30s thinking</button>}
          {!recording && <button type="button" onClick={record} className={`${chip} ${off}`}>{camera ? <Video className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}Record my answer</button>}
          {recording && <button type="button" onClick={stop} className={`${chip} bg-oxblood text-white ring-white/20`}><Square className="size-4" aria-hidden />Stop recording</button>}
          {!recording && phase !== "idle" && <button type="button" onClick={fresh} className={`${chip} ${off}`}><RotateCcw className="size-4" aria-hidden />Reset</button>}
          <button type="button" onClick={() => next()} className={`${chip} ${off}`}><Shuffle className="size-4" aria-hidden />Another question</button>
        </div>
        <label className="mt-4 inline-flex items-center gap-2 text-[12.5px] text-dark-soft">
          <input type="checkbox" checked={camera} disabled={recording} onChange={(e) => setCamera(e.target.checked)} className="size-4" /> Record video as well as sound
        </label>
        {error && <p role="alert" className="mt-3 text-[13px] text-gold">{error}</p>}
        <video ref={live} muted playsInline className={`mx-auto mt-5 w-full max-w-[420px] -scale-x-100 rounded-2xl bg-black ${recording && camera ? "" : "hidden"}`} />
        {clip && (
          <div className="mt-5">
            {clip.video ? <video src={clip.url} controls playsInline className="mx-auto w-full max-w-[420px] rounded-2xl bg-black" /> : <audio src={clip.url} controls className="mx-auto w-full max-w-[420px]" />}
            <p className="mt-2 text-[12px] text-dark-muted">Only on your device. It is gone when you leave or record again.</p>
          </div>
        )}
      </div>

      <div className="glass-dark rounded-3xl p-6 ring-1 ring-white/10">
        <p className="font-display text-[18px] font-bold text-surface">Check your answer</p>
        <ul className="mt-3 flex flex-col gap-2">
          {SELF_CHECKS.map((c) => {
            const ticked = checks.includes(c);
            return (
              <li key={c}>
                <button type="button" aria-pressed={ticked} onClick={() => setChecks(ticked ? checks.filter((x) => x !== c) : [...checks, c])} className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left text-[13.5px] leading-[1.55] text-dark-text hover:bg-white/5">
                  <span aria-hidden className={`mt-0.5 flex size-5 flex-none items-center justify-center rounded-md ring-1 ${ticked ? "bg-teal text-white ring-teal" : "ring-white/30"}`}>{ticked && <Check className="size-3.5" />}</span>{c}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="tnum mt-3 text-[12.5px] font-semibold text-gold">{checks.length} of {SELF_CHECKS.length}</p>
      </div>
    </div>
  );
}

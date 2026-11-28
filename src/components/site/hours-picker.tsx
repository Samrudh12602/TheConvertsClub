"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowRight, CalendarCheck } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const SLOTS = ["Morning", "Afternoon", "Evening"] as const;
/** Each tile is roughly a two-hour window. */
const HOURS_PER_TILE = 2;

/** Pick the windows you would be free: a feel for the commitment, and one tap to carry the number into the application form. */
export function HoursPicker() {
  const [on, setOn] = useState<Set<string>>(() => new Set(["1-2", "3-2", "5-1"]));
  const toggle = (k: string) => setOn((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const hours = on.size * HOURS_PER_TILE;
  const use = () => {
    window.dispatchEvent(new CustomEvent("mentor-hours", { detail: Math.max(1, hours) }));
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div className="rounded-3xl bg-white/[0.07] p-5 shadow-pop ring-1 ring-white/15 backdrop-blur sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><CalendarCheck className="size-4" aria-hidden />Your hours, your call</p>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-white/70">Try it</span>
      </div>
      <p className="mt-2 text-[13px] leading-[1.55] text-white/75">Tap the windows you would be free in a normal week.</p>
      <div className="mt-4 grid grid-cols-[auto_repeat(7,1fr)] items-center gap-1.5 text-[10.5px] sm:gap-2">
        <span />
        {DAYS.map((d) => <span key={d} className="text-center font-semibold uppercase tracking-wide text-white/60">{d}</span>)}
        {SLOTS.map((s, si) => (
          <div key={s} className="contents">
            <span className="pr-1 text-right font-medium text-white/60">{s.slice(0, 3)}</span>
            {DAYS.map((d, di) => {
              const k = `${di}-${si}`;
              const sel = on.has(k);
              return (
                <button key={k} type="button" onClick={() => toggle(k)} aria-pressed={sel} aria-label={`${d} ${s}`} className={clsx("h-9 rounded-lg transition-all duration-200 sm:h-10", sel ? "scale-100 bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] shadow-glow" : "bg-white/10 hover:scale-105 hover:bg-white/20")} />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-white"><span className="tnum font-display text-[34px] font-extrabold leading-none text-[#E3B35A]">{hours}</span> <span className="text-[13px] text-white/75">hours a week, about {on.size} session{on.size === 1 ? "" : "s"}</span></p>
        <button type="button" onClick={use} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-bold text-night transition-transform hover:-translate-y-0.5">Use this in my application <ArrowRight className="size-4" aria-hidden /></button>
      </div>
      <p className="mt-3 text-[11.5px] text-white/55">Nothing is assigned outside the hours you publish, and you can pause any time.</p>
    </div>
  );
}

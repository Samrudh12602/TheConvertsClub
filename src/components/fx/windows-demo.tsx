"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check } from "lucide-react";

const DAYS = ["Day 1", "Day 2", "Day 3"];
const SLOTS = ["10 am – 12", "12 – 2 pm", "2 – 4 pm", "4 – 6 pm", "6 – 8 pm", "8 – 10 pm", "10 pm – 12"];

/**
 * A small preview of the booking step: you choose two 2-hour windows (between 10 am and midnight, over the next three days or any later day).
 * We pick one, set the exact time and email the Zoom link. It books nothing: the real choice happens after you pay.
 */
export function WindowsDemo() {
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : s.length >= 2 ? [s[1], k] : [...s, k]));
  return (
    <div className="glass-dark rounded-[28px] p-5 ring-1 ring-white/10 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-[18px] font-bold text-surface">Pick two 2-hour windows</p><span className="rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold text-gold ring-1 ring-gold/30">Preview · you choose after you pay</span></div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {DAYS.map((d, di) => (
          <div key={d}>
            <p className="mb-2 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-dark-muted">{d}</p>
            <div className="flex flex-col gap-1.5">
              {SLOTS.map((t, ti) => {
                const k = `${di}-${ti}`, on = sel.includes(k);
                return <button key={k} type="button" onClick={() => toggle(k)} aria-pressed={on} className={clsx("flex min-h-10 items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-semibold transition-all sm:text-[12px]", on ? "scale-[1.03] bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_8px_20px_rgba(201,143,42,0.4)]" : "bg-white/[0.06] text-dark-soft ring-1 ring-white/10 hover:bg-white/10 hover:text-surface")}>{on && <Check className="size-3.5" aria-hidden />}{t}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-5 min-h-[44px] rounded-xl bg-white/[0.05] px-4 py-3 text-[13px] leading-[1.55] text-dark-text ring-1 ring-white/10">{sel.length === 2 ? "Two windows chosen. We pick one, set the exact time and email you the Zoom link." : sel.length === 1 ? "One more window, so we have a choice that works." : "Tap two windows that suit you."}</p>
    </div>
  );
}

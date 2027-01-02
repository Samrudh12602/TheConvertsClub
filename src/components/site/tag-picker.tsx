"use client";

import { Check } from "lucide-react";
import { GOOD_FOR, GOOD_FOR_MAX } from "@/lib/mentor-card";

/** Tap to pick up to GOOD_FOR_MAX "good for" tags. */
export function GoodForPicker({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  return (
    <fieldset>
      <legend className="type-label mb-1.5 text-ink-faint">Good for (pick up to {GOOD_FOR_MAX})</legend>
      <div className="flex flex-wrap gap-2">
        {GOOD_FOR.map((t) => {
          const on = value.includes(t);
          return (
            <button key={t} type="button" aria-pressed={on} disabled={!on && value.length >= GOOD_FOR_MAX}
              onClick={() => onChange(on ? value.filter((x) => x !== t) : [...value, t])}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors disabled:opacity-40 ${on ? "border-teal bg-teal-tint text-ink" : "border-line-strong bg-white text-ink-muted hover:border-oxblood"}`}>
              {on && <Check className="size-3.5 text-teal" aria-hidden />}{t}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

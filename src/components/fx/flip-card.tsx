"use client";

import { useState } from "react";
import { ArrowRight, RotateCw } from "lucide-react";

/**
 * A card that turns over in 3D: the front is the offer (name, price, buy), the back is how the round works and what the pack prepares you for.
 * Both faces are server-rendered children, so the page stays fast and the text is real. The face that is turned away is `inert`, so keyboard and
 * screen-reader users only meet what is showing. With reduced motion the card swaps without turning.
 */
export function FlipCard({ front, back, frontLabel = "How the round works", backLabel = "Back to the pack" }: { front: React.ReactNode; back: React.ReactNode; frontLabel?: string; backLabel?: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="h-full [perspective:1600px]">
      <div className="grid h-full transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
        <div className="flex flex-col [backface-visibility:hidden] [grid-area:1/1]" {...(flipped ? { inert: true } : {})} aria-hidden={flipped}>
          <div className="flex-1">{front}</div>
          <button type="button" onClick={() => setFlipped(true)} data-track="institute_flip" className="group mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 text-[13px] font-bold text-gold transition hover:bg-gold/20"><RotateCw className="size-4 transition-transform duration-500 group-hover:rotate-180" aria-hidden />{frontLabel}</button>
        </div>
        <div className="flex flex-col [backface-visibility:hidden] [grid-area:1/1] [transform:rotateY(180deg)]" {...(!flipped ? { inert: true } : {})} aria-hidden={!flipped}>
          <div className="flex-1">{back}</div>
          <button type="button" onClick={() => setFlipped(false)} className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-4 text-[13px] font-bold text-surface transition hover:bg-white/10"><ArrowRight className="size-4 rotate-180" aria-hidden />{backLabel}</button>
        </div>
      </div>
    </div>
  );
}

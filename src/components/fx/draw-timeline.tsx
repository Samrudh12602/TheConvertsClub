"use client";

import { useEffect, useRef } from "react";

export interface TimelineItem { when: string; what: string; more?: string }

/**
 * A vertical timeline whose gold line draws itself as you scroll down it. Each entry is an ordinary list item (real text), with a dot that
 * lights as the line reaches it. With reduced motion the line is drawn in full from the start.
 */
export function DrawTimeline({ items }: { items: TimelineItem[] }) {
  const wrap = useRef<HTMLOListElement | null>(null);
  const line = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = wrap.current, ln = line.current;
    if (!el || !ln) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { ln.style.transform = "scaleY(1)"; el.querySelectorAll<HTMLElement>("[data-dot]").forEach((d) => d.classList.add("dot-on")); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const reach = window.innerHeight * 0.62;
      const p = Math.min(1, Math.max(0, (reach - r.top) / Math.max(1, r.height)));
      ln.style.transform = `scaleY(${p.toFixed(3)})`;
      el.querySelectorAll<HTMLElement>("[data-dot]").forEach((d) => d.classList.toggle("dot-on", d.getBoundingClientRect().top < reach));
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    req();
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", req); window.removeEventListener("resize", req); };
  }, []);
  return (
    <ol ref={wrap} className="relative flex flex-col gap-8 pl-10 sm:pl-14">
      <span aria-hidden className="absolute bottom-2 left-[13px] top-2 w-px bg-white/15 sm:left-[21px]" />
      <span ref={line} aria-hidden className="absolute bottom-2 left-[12px] top-2 w-[3px] origin-top rounded-full bg-gradient-to-b from-gold to-oxblood sm:left-[20px]" style={{ transform: "scaleY(0)" }} />
      {items.map((t) => (
        <li key={t.what} className="relative">
          <span data-dot aria-hidden className="absolute -left-[41px] top-1.5 size-[18px] rounded-full border-2 border-white/30 bg-[#0b0907] transition-all duration-500 sm:-left-[57px] [&.dot-on]:border-gold [&.dot-on]:bg-gold [&.dot-on]:shadow-[0_0_16px_rgba(227,179,90,0.9)]" />
          <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-gold">{t.when}</p>
          <p className="mt-1.5 font-display text-[19px] font-bold leading-snug text-surface sm:text-[22px]">{t.what}</p>
          {t.more && <p className="mt-1.5 max-w-[60ch] text-[14.5px] leading-[1.7] text-dark-soft">{t.more}</p>}
        </li>
      ))}
    </ol>
  );
}

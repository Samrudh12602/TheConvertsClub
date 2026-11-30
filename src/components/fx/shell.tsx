"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export interface RailItem { id: string; label: string }

/**
 * The frame around the whole front page. It gives the page one continuous dark backdrop (drifting colour, a grid, grain), adds a soft light that follows the mouse, and a row of dots on the right edge that
 * show where you are and jump between sections. All of it is mouse-and-wide-screen decoration: phones get the backdrop only, and reduced
 * motion gets no cursor light, no scroll tracking and no loops.
 */
export function PageShell({ children, rail }: { children: React.ReactNode; rail: RailItem[] }) {
  const root = useRef<HTMLDivElement | null>(null);
  const dot = useRef<HTMLDivElement | null>(null);
  const ring = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(rail[0]?.id ?? "");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (calm) return;
    let raf = 0, tx = -100, ty = -100, rx = -100, ry = -100, big = false, shown = false;
    // The loop runs only while the trailing ring is catching up with the pointer.
    const loop = () => {
      raf = 0;
      let busy = false;
      if (fine) {
        rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
        if (ring.current) ring.current.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) scale(${big ? 1.9 : 1})`;
        busy = Math.abs(tx - rx) > 0.3 || Math.abs(ty - ry) > 0.3;
      }
      if (busy) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX; ty = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      if (!shown) { shown = true; rx = tx; ry = ty; dot.current?.classList.remove("opacity-0"); ring.current?.classList.remove("opacity-0"); }
      big = Boolean((e.target as HTMLElement | null)?.closest?.("a, button, summary, input, textarea, select, label"));
      kick();
    };
    const onLeave = () => { shown = false; dot.current?.classList.add("opacity-0"); ring.current?.classList.add("opacity-0"); };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); };
  }, []);

  // Which section is in the middle of the window.
  useEffect(() => {
    const els = rail.map((r) => document.getElementById(r.id)).filter((x): x is HTMLElement => Boolean(x));
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id); }, { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [rail]);

  return (
    <div ref={root} className="relative isolate -mb-12 overflow-x-clip bg-[#0b0907] pb-12 text-surface">
      {/* one backdrop for the whole page */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <span className="anim-aurora-a absolute -left-40 top-[10%] size-[620px] rounded-full bg-oxblood/30 blur-[130px] max-sm:size-[320px] max-sm:blur-[70px]" />
        <span className="anim-aurora-b absolute -right-40 bottom-[5%] size-[560px] rounded-full bg-gold/16 blur-[130px] max-sm:size-[300px] max-sm:blur-[70px]" />
        <span className="grid-lines absolute inset-0 opacity-70" />
        <span className="grain absolute inset-0" />
      </div>

      {children}

      {/* the pointer's light (mouse only) */}
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] hidden size-2 rounded-full bg-gold opacity-0 transition-opacity duration-300 [@media(pointer:fine)]:block" />
      <div ref={ring} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[69] hidden size-9 rounded-full border border-gold/60 bg-gold/10 opacity-0 transition-[opacity] duration-300 [@media(pointer:fine)]:block" />

      {/* section dots */}
      <nav aria-label="Sections" className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 2xl:flex">
        {rail.map((r) => (
          <a key={r.id} href={`#${r.id}`} aria-label={r.label} aria-current={active === r.id ? "true" : undefined} className="group relative flex size-5 items-center justify-center no-underline hover:no-underline">
            <span className={clsx("block rounded-full transition-all duration-300", active === r.id ? "size-3 bg-gold shadow-[0_0_14px_rgba(227,179,90,0.9)]" : "size-1.5 bg-white/30 group-hover:bg-white/70")} />
            <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-surface opacity-0 transition-opacity group-hover:opacity-100">{r.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface Opt { t: string; b: string; href: string; cta: string }

const CARD_W = 330;

/** One option, as a dark glass card. */
function OptCard({ o, i }: { o: Opt; i: number }) {
  return (
    <>
      <span aria-hidden className="absolute -right-3 -top-5 font-display text-[96px] font-extrabold leading-none text-white/[0.05]">{String(i + 1).padStart(2, "0")}</span>
      <p className="relative font-display text-[21px] font-bold leading-snug text-surface">{o.t}</p>
      <p className="relative mt-2 flex-1 text-[13.5px] leading-[1.6] text-dark-soft">{o.b}</p>
      <span className="relative mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-gold">{o.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
    </>
  );
}

/**
 * "Where do I start?" as a ring of cards turning around you. It turns by itself, pauses when you point at it or tab into it, and you can
 * drag it. Cards facing away fade and stop taking clicks. On phones it is a row you swipe; with reduced motion it is a plain grid.
 */
export function Carousel3D({ items }: { items: Opt[] }) {
  const ring = useRef<HTMLDivElement | null>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const n = items.length, step = 360 / n;
  const radius = Math.round(CARD_W / 2 / Math.tan(Math.PI / n)) + 70;

  useEffect(() => {
    const host = ring.current?.parentElement;
    if (!host || !ring.current) return;
    if (window.matchMedia("(min-width: 768px)").matches === false || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let angle = 0, vel = 0.045, last = 0, raf = 0, visible = true, paused = false, dragging = false, lx = 0, moved = 0;
    const apply = () => {
      ring.current!.style.transform = `translateZ(${-radius}px) rotateY(${angle.toFixed(2)}deg)`;
      cards.current.forEach((c, i) => {
        if (!c) return;
        const f = Math.cos(((i * step + angle) * Math.PI) / 180);
        c.style.opacity = (0.3 + 0.7 * Math.max(0, f)).toFixed(3);
        c.style.pointerEvents = f > 0.3 ? "auto" : "none";
      });
    };
    const tick = (t: number) => {
      raf = 0;
      if (!visible) return;
      const dt = last ? Math.min(48, t - last) : 16;
      last = t;
      if (!dragging) { if (!paused) vel += (0.045 - vel) * 0.04; else vel *= 0.9; angle += vel * dt; }
      apply();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(tick); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    io.observe(host);
    const down = (e: PointerEvent) => { dragging = true; lx = e.clientX; moved = 0; };
    const move = (e: PointerEvent) => { if (!dragging) return; const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); angle += dx * 0.32; vel = dx * 0.02; };
    const up = () => { dragging = false; };
    const enter = () => { paused = true; };
    const leave = () => { paused = false; dragging = false; };
    const click = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } };
    host.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter); host.addEventListener("focusout", leave);
    host.addEventListener("click", click, true);
    start();
    return () => { cancelAnimationFrame(raf); io.disconnect(); host.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); host.removeEventListener("pointerenter", enter); host.removeEventListener("pointerleave", leave); host.removeEventListener("focusin", enter); host.removeEventListener("focusout", leave); host.removeEventListener("click", click, true); };
  }, [n, step, radius]);

  const flat = "group relative flex min-h-[190px] flex-col overflow-hidden rounded-3xl p-5 no-underline hover:no-underline glass-solid ring-1 ring-white/10";
  return (
    <>
      <div className="relative hidden h-[450px] cursor-grab touch-pan-y select-none [perspective:1500px] [perspective-origin:50%_40%] active:cursor-grabbing md:block md:motion-reduce:hidden">
        <div ref={ring} className="absolute left-1/2 top-[6%] h-[330px] [transform-style:preserve-3d]" style={{ width: CARD_W, marginLeft: -CARD_W / 2, transform: `translateZ(${-radius}px)` }}>
          {items.map((o, i) => (
            <Link key={o.t} href={o.href} ref={(el) => { cards.current[i] = el; }} draggable={false} data-track={`home_start_${i}`} className="beam group absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-6 no-underline glass-solid ring-1 ring-white/10 hover:no-underline [backface-visibility:hidden]" style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}>
              <OptCard o={o} i={i} />
            </Link>
          ))}
        </div>
      </div>
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 md:hidden">
        {items.map((o, i) => <Link key={o.t} href={o.href} data-track={`home_start_${i}`} className={`${flat} w-[78%] flex-none snap-center`}><OptCard o={o} i={i} /></Link>)}
      </div>
      <div className="hidden gap-3 md:motion-reduce:grid md:motion-reduce:grid-cols-3">
        {items.map((o, i) => <Link key={o.t} href={o.href} data-track={`home_start_${i}`} className={flat}><OptCard o={o} i={i} /></Link>)}
      </div>
    </>
  );
}

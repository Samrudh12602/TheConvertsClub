"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { Visual, type VisualKey } from "./journey-visuals";

export interface JourneyStep { n: string; kicker: string; title: string; body: string; points: string[]; visual: VisualKey; href?: string; cta?: string; track?: string; soon?: boolean }

/** Where card `i` sits when the scroll position is `pos` (0 = first step, steps.length - 1 = last): a deck that fans out and turns. */
const place = (i: number, pos: number) => {
  const o = i - pos, a = Math.abs(o);
  return {
    transform: `translate3d(${(o * 17).toFixed(2)}%, ${(a * 3).toFixed(2)}%, ${(-a * 170).toFixed(1)}px) rotateY(${(o * -30).toFixed(2)}deg) rotateX(${(a * 2).toFixed(2)}deg)`,
    opacity: Math.max(0, 1 - a * 0.72).toFixed(3),
    zIndex: 20 - Math.round(a * 4),
    pointerEvents: (a < 0.5 ? "auto" : "none") as "auto" | "none",
  };
};

/**
 * Practice, analyse, plan, convert. On a wide screen the section pins to the window and the scroll drives a 3D deck: each step's picture turns
 * to the front as its words come up. On a phone there is no pinning; each step is simply a card in the page.
 */
export function Journey({ steps }: { steps: JourneyStep[] }) {
  const outer = useRef<HTMLDivElement | null>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(0);
  const n = steps.length;

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 768px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = -1;
    const update = () => {
      raf = 0;
      if (!wide.matches) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      let pos = p * (n - 1);
      if (calm) pos = Math.round(pos); // reduced motion: the deck snaps from step to step instead of gliding
      cards.current.forEach((c, i) => { if (!c) return; const s = place(i, pos); c.style.transform = s.transform; c.style.opacity = s.opacity; c.style.zIndex = String(s.zIndex); c.style.pointerEvents = s.pointerEvents; });
      if (fill.current) fill.current.style.transform = `scaleY(${p.toFixed(3)})`;
      const a = Math.min(n - 1, Math.round(pos));
      if (a !== last) { last = a; setActive(a); }
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    req();
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", req); window.removeEventListener("resize", req); };
  }, [n]);

  return (
    <section id="journey" aria-label="How it works" className="relative scroll-mt-16 bg-night text-surface">
      {/* wide screens: pinned, scroll-driven */}
      <div ref={outer} className="relative hidden md:block" style={{ height: `${100 + (n - 1) * 85}svh` }}>
        <div className="sticky top-16 flex h-[calc(100svh-64px)] items-center overflow-hidden">
          <span aria-hidden className="anim-aurora-a absolute -left-40 top-0 size-[520px] rounded-full bg-oxblood/45 blur-[110px]" />
          <span aria-hidden className="anim-aurora-b absolute -right-32 bottom-0 size-[480px] rounded-full bg-gold/25 blur-[110px]" />
          <span aria-hidden className="grid-lines absolute inset-0 opacity-60" />
          <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-[0.92fr_1.08fr] items-center gap-10 px-5 lg:gap-16">
            <div className="flex gap-6">
              <div aria-hidden className="relative my-2 w-[3px] flex-none rounded-full bg-white/10"><span ref={fill} className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-gold to-oxblood" style={{ transform: "scaleY(0)" }} /></div>
              <div className="min-w-0 flex-1">
                <ol className="flex gap-2.5" aria-label="Steps">{steps.map((s, i) => <li key={s.n} className={clsx("rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-300", i === active ? "bg-gold text-[#16130F]" : "bg-white/10 text-dark-soft")}>{s.n} {s.kicker}</li>)}</ol>
                <div className="mt-7 grid">
                  {steps.map((s, i) => (
                    <div key={s.n} aria-hidden={i !== active} className={clsx("[grid-area:1/1] transition-all duration-500", i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0")}>
                      <h2 className="font-display text-[40px] font-bold leading-[1.06] tracking-[-0.01em] lg:text-[48px]">{s.title}</h2>
                      <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-dark-body">{s.body}</p>
                      <ul className="mt-5 space-y-2.5">{s.points.map((p) => <li key={p} className="flex items-start gap-3 text-[14px] leading-[1.55] text-dark-text"><span className="mt-[7px] size-1.5 flex-none rounded-full bg-gold" />{p}</li>)}</ul>
                      {s.href && <Link href={s.href} tabIndex={i === active ? 0 : -1} data-track={s.track} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[15px] font-extrabold text-[#16130F] no-underline shadow-[0_10px_30px_rgba(201,143,42,0.35)] hover:no-underline hover:brightness-105">{s.cta}<ArrowRight className="size-4" aria-hidden /></Link>}
                      {s.soon && <span className="mt-7 inline-block rounded-full bg-gold/20 px-4 py-2 text-[12px] font-bold text-gold ring-1 ring-gold/40">Opens after the SNAP season</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div aria-hidden className="relative h-[470px] [perspective:1500px] [perspective-origin:50%_45%]">
              {steps.map((s, i) => (
                <div key={s.n} ref={(el) => { cards.current[i] = el; }} className="absolute left-1/2 top-1/2 w-[min(92%,460px)] -translate-x-1/2 -translate-y-1/2 will-change-transform [transform-style:preserve-3d]" style={place(i, 0)}>
                  <Visual k={s.visual} on={i === active} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* phones: a plain stack */}
      <div className="relative overflow-hidden px-5 py-14 md:hidden">
        <span aria-hidden className="anim-aurora-a absolute -left-24 top-0 size-80 rounded-full bg-oxblood/40 blur-[90px]" />
        <p className="relative type-eyebrow text-gold">How it works</p>
        <ol className="relative mt-6 space-y-12">
          {steps.map((s) => (
            <li key={s.n}>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold">{s.n} · {s.kicker}</p>
              <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.1]">{s.title}</h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-dark-body">{s.body}</p>
              <div className="mt-5"><Visual k={s.visual} on /></div>
              <ul className="mt-5 space-y-2.5">{s.points.map((p) => <li key={p} className="flex items-start gap-3 text-[14px] leading-[1.55] text-dark-text"><span className="mt-[7px] size-1.5 flex-none rounded-full bg-gold" />{p}</li>)}</ul>
              {s.href && <Link href={s.href} data-track={s.track} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-5 font-display text-[15px] font-extrabold text-[#16130F] no-underline hover:no-underline">{s.cta}<ArrowRight className="size-4" aria-hidden /></Link>}
              {s.soon && <span className="mt-5 inline-block rounded-full bg-gold/20 px-4 py-2 text-[12px] font-bold text-gold ring-1 ring-gold/40">Opens after the SNAP season</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

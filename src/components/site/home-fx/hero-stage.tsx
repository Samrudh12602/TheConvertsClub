"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's stage. It owns one animation loop and writes a few CSS variables onto its own element; everything inside (the 3D rig, the
 * layers, the glow that follows the pointer) just reads them, so nothing re-renders. With a mouse the scene turns toward the pointer; on a
 * phone, or when the pointer is idle, it sways on its own. The loop sleeps while the hero is off screen, and with reduced motion it sets a
 * still pose once and never runs.
 */
export function HeroStage({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (cx: number, cy: number, sp: number) => {
      el.style.setProperty("--gx", cx.toFixed(3));
      el.style.setProperty("--gy", cy.toFixed(3));
      el.style.setProperty("--ry", `${(-14 + cx * 17).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(7 - cy * 11).toFixed(2)}deg`);
      el.style.setProperty("--sp", sp.toFixed(3));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { set(0, 0, 0); return; }

    let tx = 0, ty = 0, cx = 0, cy = 0, lastMove = -1e9, raf = 0, visible = true;
    const tick = (t: number) => {
      raf = 0;
      if (!visible) return;
      if (t - lastMove > 2200) { tx = Math.sin(t / 2600) * 0.75; ty = Math.cos(t / 3300) * 0.4; } // idle: drift by itself
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      const sp = Math.min(1, Math.max(0, window.scrollY / Math.max(1, el.offsetHeight)));
      set(cx, cy, sp);
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      lastMove = performance.now();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { threshold: 0 });
    io.observe(el);
    el.addEventListener("pointermove", onMove, { passive: true });
    start();
    return () => { io.disconnect(); el.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return <section ref={ref} id={id} className={className}>{children}</section>;
}

"use client";

import { useRef } from "react";
import clsx from "clsx";

/**
 * A card that turns toward the pointer in 3D, with a soft shine that follows it. Writes CSS variables straight to the element, so moving the
 * mouse never re-renders React. Mouse only; touch and reduced motion get a still card.
 */
export function Tilt3D({ children, className, max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const off = () => window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div
      ref={ref}
      className={clsx("[perspective:1100px]", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || off()) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--tx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
        el.style.setProperty("--ty", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
        el.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
        el.style.setProperty("--so", "1");
      }}
      onPointerLeave={() => { const el = ref.current; if (!el) return; el.style.setProperty("--tx", "0deg"); el.style.setProperty("--ty", "0deg"); el.style.setProperty("--so", "0"); }}
    >
      <div className="relative h-full transition-transform duration-200 ease-out [transform-style:preserve-3d]" style={{ transform: "rotateX(var(--tx, 0deg)) rotateY(var(--ty, 0deg))" }}>
        {children}
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--so,0)] transition-opacity duration-300" style={{ background: "radial-gradient(320px circle at var(--sx, 50%) var(--sy, 50%), rgba(255,255,255,0.16), transparent 60%)" }} />
      </div>
    </div>
  );
}

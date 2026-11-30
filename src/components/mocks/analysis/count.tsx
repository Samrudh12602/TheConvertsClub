"use client";

import { useEffect } from "react";
import { useInView } from "./use-in-view";

const ease = (p: number) => 1 - Math.pow(1 - p, 4);

/** A number that counts up from zero when it comes into view. The final value is always there for screen readers and reduced-motion visitors. */
export function Count({ value, decimals = 0, duration = 1300, className, suffix = "" }: { value: number; decimals?: number; duration?: number; className?: string; suffix?: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.3);
  const fmt = (n: number) => `${n.toFixed(decimals).replace(/\.0+$/, "").replace(/(\.\d)0$/, "$1")}${suffix}`;
  useEffect(() => {
    const el = ref.current;
    if (!seen || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(value); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      el.textContent = fmt(value * ease(p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, value, duration, decimals, suffix]);
  return (
    <>
      <span ref={ref} aria-hidden className={className}>{fmt(0)}</span>
      <span className="sr-only">{fmt(value)}</span>
    </>
  );
}

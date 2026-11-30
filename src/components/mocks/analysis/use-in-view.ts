"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element has scrolled into view (and straight away when the browser has no IntersectionObserver or the person asked for reduced
 * motion). Charts start collapsed and animate open when this flips. Their CSS transitions carry `motion-reduce:transition-none`, so reduced-motion
 * visitors simply see the finished chart.
 */
export function useInView<T extends HTMLElement | SVGElement = HTMLDivElement>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setSeen(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

"use client";

import { useEffect, useState } from "react";

/** A countdown that actually runs, like the exam's clock. The server draws the starting time, so nothing differs on first paint. */
export function Clock({ from = 3521, className }: { from?: number; className?: string }) {
  const [s, setS] = useState(from);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setS((v) => (v <= 1 ? from : v - 1)), 1000);
    return () => clearInterval(t);
  }, [from]);
  return <span className={className}>{String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}</span>;
}

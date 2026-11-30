"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";

/**
 * Makes a decorative element drift against the scroll, relative to where its section sits in the window (so it is centred when the section is
 * centred, however far down the page that is). It measures the parent, which never moves, so there is no feedback. Off for reduced motion.
 */
function useDrift(speed: number) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current, host = el?.parentElement;
    if (!el || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, on = true;
    const update = () => {
      raf = 0;
      if (!on) return;
      const r = host.getBoundingClientRect();
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - window.innerHeight / 2) * -speed).toFixed(1)}px, 0)`;
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) req(); }, { rootMargin: "200px 0px" });
    io.observe(host);
    window.addEventListener("scroll", req, { passive: true });
    req();
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("scroll", req); };
  }, [speed]);
  return ref;
}

/** A decorative wireframe cube that turns forever and drifts as you scroll. Hidden from assistive tech. */
export function Cube({ size = 90, className, speed = 0.06 }: { size?: number; className?: string; speed?: number }) {
  const ref = useDrift(speed);
  return (
    <div ref={ref} aria-hidden className={clsx("pointer-events-none absolute [perspective:700px]", className)}>
      <div className="cube" style={{ ["--s" as string]: `${size}px` }}><i /><i /><i /><i /><i /><i /></div>
    </div>
  );
}

/** A soft glow or ring that drifts at its own pace as the page scrolls. */
export function Drift({ className, speed = 0.1, children }: { className?: string; speed?: number; children?: React.ReactNode }) {
  const ref = useDrift(speed);
  return <div ref={ref} aria-hidden className={clsx("pointer-events-none absolute", className)}>{children}</div>;
}

/** Huge outlined and filled words that slide past in opposite directions between the sections. */
export function Kinetic() {
  const a = ["PRACTICE", "ANALYSE", "PLAN", "CONVERT"];
  const row = (rev: boolean, outline: boolean) => (
    <div className="flex w-max select-none gap-10 whitespace-nowrap" style={{ animation: `${rev ? "marquee-rev 70s" : "marquee 60s"} linear infinite` }}>
      {[...a, ...a, ...a, ...a].map((w, i) => (
        <span key={i} className={clsx("flex items-center gap-10 font-display text-[clamp(56px,10vw,150px)] font-extrabold leading-none tracking-tight", outline ? "text-outline" : "bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent")}>
          {w}<span className="size-3 rounded-full bg-gold sm:size-5" />
        </span>
      ))}
    </div>
  );
  return (
    <div aria-hidden className="relative overflow-hidden py-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="flex flex-col gap-3">{row(false, true)}{row(true, false)}</div>
    </div>
  );
}

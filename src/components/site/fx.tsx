"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Briefcase, CalendarCheck, Check, Cpu, GraduationCap, Mail, MonitorPlay, PhoneCall, Send, ShieldCheck, Trophy, Users, Wallet } from "lucide-react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Icons the server pages can ask for by name (a component cannot be passed from a server page to a client one). */
const ICONS = { mba: GraduationCap, mentor: Users, work: Briefcase, tech: Cpu, win: Trophy, build: MonitorPlay, call: PhoneCall, mail: Mail, send: Send, shield: ShieldCheck, pay: Wallet, hours: CalendarCheck, check: Check } as const;
export type FxIcon = keyof typeof ICONS;
export function FxIconView({ name, className }: { name: FxIcon; className?: string }) {
  const I = ICONS[name];
  return <I className={className} aria-hidden />;
}

/** A thin gold bar at the top of the window that fills as the page is read. */
export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const h = document.documentElement; setP(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))); }); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]"><div className="h-full origin-left bg-gradient-to-r from-oxblood via-gold to-[#E3B35A]" style={{ transform: `scaleX(${p})` }} /></div>;
}

/** One phrase at a time, sliding in. The first phrase is what the server sends, so it reads fine without JavaScript. */
export function RotatingWords({ words, every = 2800, className }: { words: string[]; every?: number; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced() || words.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), every);
    return () => clearInterval(t);
  }, [words.length, every]);
  return <span key={i} className={clsx("inline-block animate-word-in", className)}>{words[i]}</span>;
}

/** Tilts toward the pointer, with a soft shine that follows it. Still for touch and reduced-motion. */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t, setT] = useState({ x: 0, y: 0, mx: 50, my: 50, on: false });
  return (
    <div
      ref={ref}
      className={clsx("[perspective:900px]", className)}
      onPointerMove={(e) => {
        if (e.pointerType === "touch" || reduced()) return;
        const r = ref.current!.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        setT({ x: (0.5 - py) * 10, y: (px - 0.5) * 12, mx: px * 100, my: py * 100, on: true });
      }}
      onPointerLeave={() => setT({ x: 0, y: 0, mx: 50, my: 50, on: false })}
    >
      <div className="relative transition-transform duration-200 ease-out [transform-style:preserve-3d]" style={{ transform: `rotateX(${t.x}deg) rotateY(${t.y}deg)` }}>
        {children}
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300" style={{ opacity: t.on ? 1 : 0, background: `radial-gradient(260px circle at ${t.mx}% ${t.my}%, rgba(255,255,255,0.28), transparent 60%)` }} />
      </div>
    </div>
  );
}

/** A card that glows under the pointer and lifts a little. */
export function Spot({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx("spot transition-transform duration-300 hover:-translate-y-1", className)}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); }}
    >
      {children}
    </div>
  );
}

/** Counts up when it scrolls into view, then keeps a "+" or other suffix. */
export function Stat({ value, suffix = "", label, className }: { value: number; suffix?: string; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || reduced()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1400); setShown(Math.round(value * (1 - Math.pow(1 - p, 4)))); if (p < 1) raf = requestAnimationFrame(tick); };
      setShown(0);
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return (
    <div ref={ref} className={className}>
      <p className="tnum font-display text-[40px] font-extrabold leading-none tracking-tight sm:text-[48px]">{shown.toLocaleString("en-IN")}<span className="text-gold">{suffix}</span></p>
      <p className="mt-2 text-[12.5px] leading-[1.45] opacity-80">{label}</p>
    </div>
  );
}

/** A row of short facts that drifts sideways forever. Pauses on hover. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={clsx("group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]", className)} aria-label={items.join(", ")}>
      <ul aria-hidden className="flex w-max animate-marquee gap-3 group-hover:[animation-play-state:paused]">
        {row.map((t, i) => <li key={i} className="flex flex-none items-center gap-3 whitespace-nowrap rounded-full border border-line bg-card px-4 py-2 text-[13px] font-semibold text-ink-2 shadow-xs"><span className="size-1.5 rounded-full bg-gold" />{t}</li>)}
      </ul>
    </div>
  );
}

/** A vertical timeline whose line draws itself as you scroll, lighting each stop when it is reached. */
export function ScrollTimeline({ items }: { items: { icon: FxIcon; label: string; title: string; body?: string }[] }) {
  const wrap = useRef<HTMLOListElement | null>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    if (reduced()) { const t = setTimeout(() => setP(1), 0); return () => clearTimeout(t); }
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const el = wrap.current; if (!el) return; const r = el.getBoundingClientRect(); const vh = window.innerHeight; setP(Math.min(1, Math.max(0, (vh * 0.62 - r.top) / r.height))); }); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <ol ref={wrap} className="relative flex flex-col gap-8 pl-14 sm:pl-16">
      <span aria-hidden className="absolute bottom-2 left-[19px] top-2 w-0.5 rounded-full bg-line sm:left-[23px]" />
      <span aria-hidden className="absolute left-[19px] top-2 w-0.5 origin-top rounded-full bg-gradient-to-b from-oxblood via-gold to-[#E3B35A] sm:left-[23px]" style={{ height: "calc(100% - 1rem)", transform: `scaleY(${p})` }} />
      {items.map((it, i) => {
        const lit = p >= (i + 0.4) / items.length;
        return (
          <li key={it.title} className={clsx("relative transition-all duration-500", lit ? "translate-x-0 opacity-100" : "translate-x-3 opacity-45")}>
            <span className={clsx("absolute -left-14 top-0 flex size-10 items-center justify-center rounded-full border-2 transition-all duration-500 sm:-left-16 sm:size-12", lit ? "scale-100 border-gold bg-gold text-white shadow-glow" : "scale-90 border-line bg-card text-ink-faint")}><FxIconView name={it.icon} className="size-4 sm:size-5" /></span>
            <p className="type-label text-gold-deep">{it.label}</p>
            <p className="mt-1 font-display text-[18px] font-bold leading-snug text-ink sm:text-[20px]">{it.title}</p>
            {it.body && <p className="mt-1.5 max-w-[60ch] text-[13.5px] leading-[1.7] text-ink-muted">{it.body}</p>}
          </li>
        );
      })}
    </ol>
  );
}

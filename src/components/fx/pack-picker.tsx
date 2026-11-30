"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check } from "lucide-react";

export interface PackOption { key: string; mocks: number; label: string; title: string; subtitle: string; href: string; track: string; price: React.ReactNode; per?: string; bullets: string[]; note?: string }

/**
 * Choose a pack: a two-way switch (for example 5 or 10 mocks). The price block swaps with a small rise, a row of mock tiles lights up to show
 * how many you get, and the one gold button buys the chosen pack. The prices themselves are drawn on the server, so every rule (launch price,
 * mentor code, referral) is exactly what the old page showed.
 */
export function PackPicker({ options, startKey }: { options: PackOption[]; startKey?: string }) {
  const [key, setKey] = useState(startKey ?? options[options.length - 1].key);
  const cur = options.find((o) => o.key === key) ?? options[0];
  const max = Math.max(...options.map((o) => o.mocks));
  return (
    <div className="beam glass-dark relative overflow-hidden rounded-[32px] p-6 ring-1 ring-white/10 sm:p-9">
      <span aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-gold/20 blur-3xl" />
      <div role="tablist" aria-label="Choose a pack" className="relative mx-auto flex w-fit gap-1 rounded-full bg-white/[0.07] p-1 ring-1 ring-white/10">
        {options.map((o) => (
          <button key={o.key} role="tab" type="button" aria-selected={o.key === key} onClick={() => setKey(o.key)} data-track={`${o.track}_pick`}
            className={clsx("min-h-11 rounded-full px-5 text-[14px] font-bold transition-all", o.key === key ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-md" : "text-dark-soft hover:text-surface")}>
            {o.mocks} mocks{o.label ? <span className="ml-1.5 hidden text-[10.5px] font-extrabold uppercase tracking-wide opacity-80 sm:inline">{o.label}</span> : null}
          </button>
        ))}
      </div>
      <div key={cur.key} className="relative mt-8 grid animate-fade-up items-center gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h3 className="font-display text-[30px] font-bold leading-tight text-surface sm:text-[36px]">{cur.title}</h3>
          <p className="mt-1 text-[14px] text-dark-soft">{cur.subtitle}</p>
          <div className="mt-5 text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:text-[48px] [&_.font-display]:font-extrabold [&_.font-display]:text-transparent">{cur.price}</div>
          {cur.per && <p className="mt-2 text-[13px] font-semibold text-gold">{cur.per}</p>}
          <ul className="mt-5 flex flex-col gap-2.5">{cur.bullets.map((b) => <li key={b} className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-dark-text"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal/30 text-teal-line"><Check className="size-3" aria-hidden /></span>{b}</li>)}</ul>
          {cur.note && <p className="mt-4 text-[12px] leading-[1.55] text-dark-muted">{cur.note}</p>}
          <Link href={cur.href} data-track={cur.track} className="mt-6 inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.4)] ring-1 ring-white/30 hover:no-underline hover:brightness-105 sm:w-auto">Buy now<ArrowRight className="size-5" aria-hidden /></Link>
        </div>
        <div aria-hidden>
          <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-dark-muted">{cur.mocks} full-length mocks</p>
          <div className="mx-auto grid max-w-[300px] grid-cols-5 gap-2.5">
            {Array.from({ length: max }, (_, i) => {
              const on = i < cur.mocks;
              return <span key={i} className={clsx("flex aspect-[3/4] items-center justify-center rounded-lg font-display text-[15px] font-extrabold transition-all duration-500", on ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_8px_20px_rgba(201,143,42,0.35)]" : "bg-white/[0.06] text-white/25 ring-1 ring-white/10")} style={{ transitionDelay: `${i * 35}ms`, transform: on ? "translateY(0)" : "translateY(4px)" }}>{i + 1}</span>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

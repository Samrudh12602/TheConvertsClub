"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

/** One chapter of the analysis: a small left-hand label that stays in view while you read, and the content beside it. No box around it. */
export function Chapter({ id, n, title, lead, children }: { id: string; n: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-line pt-10 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
      <header className="mb-6 lg:sticky lg:top-28 lg:mb-0 lg:self-start">
        <p className="font-display text-[13px] font-bold tracking-[0.12em] text-oxblood">{n}</p>
        <h2 id={`${id}-title`} className="mt-1 font-display text-[27px] font-bold leading-[1.08] tracking-[-0.01em] text-ink">{title}</h2>
        <p className="mt-2.5 max-w-[34ch] text-[13px] leading-[1.6] text-ink-muted">{lead}</p>
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A slim bar that follows you down the page: jump to a chapter, and it shows which one you are in. */
export function ChapterNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id); }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="Sections of this analysis" className="sticky top-[58px] z-[4] -mx-1 overflow-x-auto rounded-full border border-line bg-card/90 px-1.5 py-1.5 shadow-card backdrop-blur [scrollbar-width:none]">
      <ul className="flex min-w-max gap-1">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(i.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} aria-current={active === i.id ? "true" : undefined}
              className={clsx("block whitespace-nowrap rounded-full px-3.5 py-2 text-[12.5px] font-semibold leading-none no-underline transition-colors hover:no-underline", active === i.id ? "bg-ink text-white" : "text-ink-muted hover:text-ink")}>{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

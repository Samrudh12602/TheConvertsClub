"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

/** A searchable list of questions: type a word and the list narrows. Everything is real text in the page (so it is indexed), just hidden when it does not match. */
export function FaqSearch({ items }: { items: { q: string; a: string }[] }) {
  const [term, setTerm] = useState("");
  const t = term.trim().toLowerCase();
  const shown = useMemo(() => (t ? items.filter((f) => f.q.toLowerCase().includes(t) || f.a.toLowerCase().includes(t)) : items), [items, t]);
  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Search the questions</span>
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-dark-muted" aria-hidden />
        <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search: refund, recording, reschedule…" className="min-h-[60px] w-full rounded-2xl border border-white/15 bg-white/[0.06] pl-14 pr-5 text-[16px] text-surface placeholder:text-dark-muted focus:border-gold focus:outline-none" />
      </label>
      <p aria-live="polite" className="mt-3 text-[12.5px] text-dark-muted">{t ? `${shown.length} of ${items.length} questions` : `${items.length} questions`}</p>
      <div className="mt-4 flex flex-col gap-3">
        {items.map((f) => (
          <details key={f.q} hidden={!shown.includes(f)} className="group glass-dark rounded-2xl px-5 py-4 ring-1 ring-white/10 transition-colors open:bg-white/[0.07] open:ring-gold/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold leading-[1.4] text-surface [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden className="flex size-7 flex-none items-center justify-center rounded-full bg-gold/15 text-[16px] text-gold transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <p className="faq-body mt-3 text-pretty text-[14px] leading-[1.7] text-dark-soft">{f.a}</p>
          </details>
        ))}
        {t && shown.length === 0 && <p className="rounded-2xl bg-white/[0.04] p-5 text-[14px] text-dark-soft ring-1 ring-white/10">Nothing matches that. Try a shorter word, or <a href="/contact" className="font-semibold text-gold">ask us directly</a>.</p>}
      </div>
    </div>
  );
}

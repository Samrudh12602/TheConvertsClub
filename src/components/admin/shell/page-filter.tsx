"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Filter, X } from "lucide-react";
import { toCsv } from "@/lib/csv-view";

const ITEMS = ".admin-content tbody tr, .admin-content [data-item]";

/**
 * "Filter this page": hides the rows and cards that don't contain what you type, on whichever tab you are on, and downloads the
 * table in front of you. It works on what is already drawn, so nothing is fetched again. Press / to jump to it.
 */
export function PageFilter() {
  const pathname = usePathname();
  const [state, setState] = useState({ q: "", at: pathname });
  const q = state.at === pathname ? state.q : "";
  const [count, setCount] = useState({ total: 0, shown: 0, table: false });
  const input = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.querySelector(".admin-content");
    if (!root) return;
    let raf = 0;
    const apply = () => {
      const needle = q.trim().toLowerCase();
      const items = [...document.querySelectorAll<HTMLElement>(ITEMS)];
      let shown = 0;
      for (const el of items) {
        const hit = !needle || (el.textContent ?? "").toLowerCase().includes(needle);
        el.toggleAttribute("data-filtered", !hit);
        if (hit) shown++;
      }
      const next = { total: items.length, shown, table: Boolean(root.querySelector("table")) };
      setCount((c) => (c.total === next.total && c.shown === next.shown && c.table === next.table ? c : next));
    };
    const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); };
    soon();
    const seen = new MutationObserver(soon); // the page streams in, and refreshes while you look at it
    seen.observe(root, { childList: true, subtree: true });
    return () => { seen.disconnect(); cancelAnimationFrame(raf); };
  }, [q, pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (input.current) { e.preventDefault(); input.current.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const download = () => {
    const table = document.querySelector(".admin-content table");
    if (!table) return;
    const rows = [...table.querySelectorAll("tr")].filter((tr) => !tr.hasAttribute("data-filtered")).map((tr) => [...tr.querySelectorAll<HTMLElement>("th,td")].map((c) => c.querySelector("input")?.value ?? c.innerText.trim()));
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${pathname.split("/").filter(Boolean).join("-")}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!count.total && !q) return null;
  return (
    <div className="flex items-center gap-1.5">
      <label className="flex min-h-9 items-center gap-2 rounded-lg border border-line-strong bg-white px-2.5 shadow-xs focus-within:border-oxblood">
        <Filter aria-hidden className="size-3.5 flex-none text-ink-faint" />
        <input ref={input} value={q} onChange={(e) => setState({ q: e.target.value, at: pathname })} onKeyDown={(e) => { if (e.key === "Escape") { setState({ q: "", at: pathname }); e.currentTarget.blur(); } }} placeholder="Filter this page  /" aria-label="Filter this page" className="w-32 bg-transparent text-base text-ink outline-none placeholder:text-ink-faint md:w-40 md:text-[12.5px]" />
        {q && <><span className="tnum flex-none text-[11px] text-ink-faint">{count.shown}/{count.total}</span><button type="button" onClick={() => setState({ q: "", at: pathname })} aria-label="Clear filter" className="flex-none text-ink-faint hover:text-ink"><X className="size-3.5" aria-hidden /></button></>}
      </label>
      {count.table && <button type="button" onClick={download} aria-label="Download this table as CSV" title="Download this table (CSV)" className="flex size-9 items-center justify-center rounded-lg border border-line-strong bg-white text-ink-muted shadow-xs hover:border-oxblood hover:text-ink"><Download className="size-4" aria-hidden /></button>}
    </div>
  );
}

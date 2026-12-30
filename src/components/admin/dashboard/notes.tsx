"use client";

import { useSyncExternalStore } from "react";

const KEY = "admin-notes";
const subscribe = (cb: () => void) => { window.addEventListener(KEY, cb); window.addEventListener("storage", cb); return () => { window.removeEventListener(KEY, cb); window.removeEventListener("storage", cb); }; };
const read = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };

/** A scratch pad for the owner's own reminders. It stays in this browser and is sent nowhere. */
export function Notes() {
  const text = useSyncExternalStore(subscribe, read, () => "");
  return (
    <section className="overflow-hidden rounded-xl border border-gold-line bg-gold-tint shadow-card" aria-label="My notes">
      <header className="flex items-center justify-between px-4 pt-3"><h2 className="text-[13.5px] font-bold text-ink">My notes</h2><span className="text-[11px] text-ink-faint">Only on this device</span></header>
      <textarea value={text} onChange={(e) => { try { localStorage.setItem(KEY, e.target.value); } catch { /* no storage */ } window.dispatchEvent(new Event(KEY)); }} rows={5} aria-label="My notes" placeholder="Call back, follow up, ideas…" className="w-full resize-y bg-transparent px-4 py-2.5 text-base leading-[1.6] text-ink outline-none placeholder:text-ink-faint md:text-[13px]" />
    </section>
  );
}

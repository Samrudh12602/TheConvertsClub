"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Search, Users, X } from "lucide-react";
import type { PickStudent } from "@/server/mail-audience";

const TAG: Record<PickStudent["tag"], { label: string; cls: string }> = {
  bought: { label: "Bought", cls: "bg-green-tint text-green" },
  free_done: { label: "Finished free mock", cls: "bg-gold-tint text-gold-deep" },
  started: { label: "Started a mock", cls: "bg-indigo-tint text-indigo" },
  new: { label: "Not started", cls: "bg-sand text-ink-muted" },
};
const FILTERS: { key: "all" | PickStudent["tag"] | "unbought"; label: string }[] = [
  { key: "all", label: "Everyone" },
  { key: "unbought", label: "Not bought" },
  { key: "new", label: "Not started" },
  { key: "started", label: "Started a mock" },
  { key: "free_done", label: "Finished free mock" },
  { key: "bought", label: "Bought" },
];
const first = (n: string | null) => (n ?? "").replace(/\s*\(demo.*?\)/i, "").trim().split(/\s+/)[0] || "";

/** Tick the students to write to. Each gets the email with their own name, exam and link filled in when it is sent. */
export function StudentPicker({ students, picked, onChange }: { students: PickStudent[]; picked: string[]; onChange: (emails: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const set = useMemo(() => new Set(picked.map((e) => e.toLowerCase())), [picked]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return students.filter((s) => (filter === "all" || (filter === "unbought" ? s.tag !== "bought" : s.tag === filter)) && (!needle || `${s.name ?? ""} ${s.email}`.toLowerCase().includes(needle)));
  }, [students, q, filter]);
  const byEmail = useMemo(() => new Map(students.map((s) => [s.email.toLowerCase(), s])), [students]);
  const toggle = (email: string) => onChange(set.has(email.toLowerCase()) ? picked.filter((e) => e.toLowerCase() !== email.toLowerCase()) : [...picked, email]);
  const allShownPicked = shown.length > 0 && shown.every((s) => set.has(s.email.toLowerCase()));
  const toggleShown = () => onChange(allShownPicked ? picked.filter((e) => !shown.some((s) => s.email.toLowerCase() === e.toLowerCase())) : [...picked, ...shown.filter((s) => !set.has(s.email.toLowerCase())).map((s) => s.email)]);

  return (
    <div className="rounded-xl border border-oxblood-line bg-oxblood-tint/30 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="type-label text-oxblood">Pick students</p>
          <p className="text-[11.5px] text-ink-faint">Tick as many as you like. Each gets the email with their own name.</p>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-oxblood bg-white px-3.5 text-[13px] font-semibold text-oxblood hover:bg-oxblood-tint">
          <Users className="size-4" aria-hidden />{open ? "Close the list" : `Choose from ${students.length} student${students.length === 1 ? "" : "s"}`}
        </button>
      </div>

      {picked.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Chosen students">
          {picked.map((e) => {
            const s = byEmail.get(e.toLowerCase());
            return (
              <li key={e} className="inline-flex items-center gap-1.5 rounded-full border border-oxblood-line bg-white py-1 pl-3 pr-1.5 text-[12px] font-medium text-ink">
                {first(s?.name ?? null) || e}
                <button type="button" onClick={() => toggle(e)} aria-label={`Remove ${first(s?.name ?? null) || e}`} className="flex size-5 items-center justify-center rounded-full text-ink-faint hover:bg-sand hover:text-ink"><X className="size-3" aria-hidden /></button>
              </li>
            );
          })}
          <li><button type="button" onClick={() => onChange([])} className="px-2 py-1 text-[12px] font-semibold text-ink-muted underline">Clear all</button></li>
        </ul>
      )}

      {open && (
        <div className="mt-3 rounded-lg border border-line-strong bg-white">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-2.5">
            <label className="relative min-w-[180px] flex-1">
              <span className="sr-only">Search students</span>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" className="min-h-10 w-full rounded-lg border border-line-strong bg-white pl-8 pr-3 text-[13px]" />
            </label>
            <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Show" className="min-h-10 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]">
              {FILTERS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
            </select>
          </div>
          <div className="flex items-center justify-between px-3 py-2 text-[12px] text-ink-muted">
            <span>{shown.length} shown · {picked.length} chosen</span>
            <button type="button" onClick={toggleShown} disabled={!shown.length} className="font-semibold text-oxblood disabled:opacity-40">{allShownPicked ? "Untick all shown" : "Tick all shown"}</button>
          </div>
          <ul className="max-h-64 overflow-y-auto border-t border-line">
            {shown.length === 0 && <li className="px-3 py-5 text-center text-[12.5px] text-ink-faint">No student matches that.</li>}
            {shown.map((s) => {
              const on = set.has(s.email.toLowerCase());
              return (
                <li key={s.email} className="border-b border-line-soft last:border-0">
                  <label className={clsx("flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2", on ? "bg-oxblood-tint/50" : "hover:bg-surface")}>
                    <input type="checkbox" checked={on} onChange={() => toggle(s.email)} className="size-4 flex-none" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{s.name ?? "(no name)"}</span>
                      <span className="block truncate text-[11.5px] text-ink-muted">{s.email}{s.exams.length ? ` · ${s.exams.join(", ")}` : ""}</span>
                    </span>
                    <span className={clsx("flex-none rounded-full px-2 py-0.5 text-[10.5px] font-semibold", TAG[s.tag].cls)}>{TAG[s.tag].label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

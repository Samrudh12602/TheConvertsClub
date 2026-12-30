"use client";

import { useState } from "react";
import clsx from "clsx";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, GripVertical, LayoutGrid, Maximize2, Minimize2, Plus } from "lucide-react";
import { DASH_COOKIE, PRESETS, WIDGETS, presetLayout, saveCookie, serializeLayout, type Placed } from "@/lib/admin-look";

export interface Widget { id: string; title: string; node: React.ReactNode }

const tool = "flex size-8 items-center justify-center rounded-lg text-ink-muted hover:bg-line-soft hover:text-ink disabled:opacity-30";

/**
 * The dashboard as a board of cards the owner arranges: drag (or use the arrows) to reorder, make a card half or full width,
 * hide what isn't needed and bring it back. The arrangement is saved in a cookie, so it is drawn that way from the start.
 */
export function DashboardBoard({ widgets, initial, children }: { widgets: Widget[]; initial: Placed[]; children?: React.ReactNode }) {
  const [layout, setLayout] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [drag, setDrag] = useState<string | null>(null);
  const byId = new Map(widgets.map((w) => [w.id, w]));

  const save = (next: Placed[]) => { setLayout(next); saveCookie(DASH_COOKIE, serializeLayout(next)); };
  const patch = (id: string, p: Partial<Placed>) => save(layout.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const move = (id: string, to: string) => {
    const from = layout.findIndex((w) => w.id === id), at = layout.findIndex((w) => w.id === to);
    if (from < 0 || at < 0 || from === at) return;
    const next = [...layout];
    next.splice(at, 0, ...next.splice(from, 1));
    save(next);
  };
  const shown = layout.filter((w) => w.shown && byId.has(w.id) && (editing || byId.get(w.id)!.node));
  const hidden = layout.filter((w) => !w.shown && byId.has(w.id));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {children}
        <button type="button" onClick={() => setEditing(!editing)} aria-pressed={editing} className={clsx("inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-[12px] font-semibold shadow-xs", editing ? "border-transparent bg-brand text-white" : "border-line-strong bg-white text-ink-2 hover:border-oxblood")}>
          {editing ? <Check className="size-4" aria-hidden /> : <LayoutGrid className="size-4" aria-hidden />}{editing ? "Done arranging" : "Arrange dashboard"}
        </button>
      </div>

      {editing && (
        <div className="flex animate-fade-up flex-col gap-3 rounded-2xl border border-dashed border-oxblood-line bg-oxblood-tint p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="type-label mr-1 text-ink-muted">Start from</span>
            {PRESETS.map((p) => <button key={p.key} type="button" onClick={() => save(presetLayout(p.key))} className="min-h-9 rounded-full border border-line-strong bg-card px-3.5 text-[12px] font-semibold text-ink-2 hover:border-oxblood hover:text-oxblood">{p.label}</button>)}
            <button type="button" onClick={() => save(WIDGETS.map((w) => ({ ...w })))} className="min-h-9 px-2 text-[12px] font-semibold text-ink-muted underline">Reset</button>
          </div>
          {hidden.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="type-label mr-1 text-ink-muted">Add back</span>
              {hidden.map((w) => <button key={w.id} type="button" onClick={() => patch(w.id, { shown: true })} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong bg-card px-3 text-[12px] font-semibold text-ink-2 hover:border-oxblood"><Plus className="size-3.5" aria-hidden />{byId.get(w.id)!.title}</button>)}
            </div>
          )}
          <p className="text-[11.5px] text-ink-muted">Drag a card by its bar, or use the arrows.</p>
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {shown.map((w, i) => {
          const item = byId.get(w.id)!;
          return (
            <div key={w.id} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}
              className={clsx("dash-item", w.wide && "lg:col-span-2", editing && "rounded-2xl border-2 border-dashed border-oxblood-line p-2", drag === w.id && "opacity-40")}
              onDragOver={editing ? (e) => e.preventDefault() : undefined}
              onDrop={editing ? (e) => { e.preventDefault(); if (drag) move(drag, w.id); setDrag(null); } : undefined}>
              {editing && (
                <div draggable onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", w.id); setDrag(w.id); }} onDragEnd={() => setDrag(null)}
                  className="mb-2 flex cursor-grab items-center gap-1 rounded-lg bg-card px-2 py-1 shadow-card active:cursor-grabbing">
                  <GripVertical className="size-4 text-ink-faint" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-ink">{item.title}</span>
                  <button type="button" className={tool} disabled={i === 0} onClick={() => move(w.id, shown[i - 1].id)} aria-label={`Move ${item.title} earlier`}><ArrowUp className="size-4" aria-hidden /></button>
                  <button type="button" className={tool} disabled={i === shown.length - 1} onClick={() => move(w.id, shown[i + 1].id)} aria-label={`Move ${item.title} later`}><ArrowDown className="size-4" aria-hidden /></button>
                  <button type="button" className={clsx(tool, "hidden lg:flex")} onClick={() => patch(w.id, { wide: !w.wide })} aria-label={w.wide ? `Make ${item.title} half width` : `Make ${item.title} full width`} title={w.wide ? "Half width" : "Full width"}>{w.wide ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}</button>
                  <button type="button" className={tool} onClick={() => patch(w.id, { shown: false })} aria-label={`Hide ${item.title}`} title="Hide"><EyeOff className="size-4" aria-hidden /></button>
                </div>
              )}
              <div className={clsx(editing && "pointer-events-none select-none")}>
                {item.node ?? <p className="flex items-center justify-center gap-2 rounded-xl bg-line-soft px-3 py-6 text-[12px] text-ink-faint"><Eye className="size-4" aria-hidden />Nothing to show right now. It appears here when there is.</p>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

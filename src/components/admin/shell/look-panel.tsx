"use client";

import { useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import { Check, Palette, RotateCcw } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { useLook } from "@/components/admin/shell/look";
import { DEFAULT_LOOK, type Look } from "@/lib/admin-look";

export const SWATCH: Record<Look["accent"], string> = { oxblood: "#7a1f2b", blue: "#1d4f91", indigo: "#3f3a9e", plum: "#6d2c63", amber: "#96480d", graphite: "#35302b" };

const CHOICES: { key: Exclude<keyof Look, "pins" | "shut" | "accent">; label: string; options: [string, string][] }[] = [
  { key: "density", label: "Spacing", options: [["compact", "Compact"], ["standard", "Standard"], ["roomy", "Roomy"]] },
  { key: "text", label: "Text size", options: [["small", "Small"], ["standard", "Standard"], ["large", "Large"]] },
  { key: "corners", label: "Corners", options: [["sharp", "Sharp"], ["soft", "Soft"], ["round", "Round"]] },
  { key: "cards", label: "Cards", options: [["raised", "Raised"], ["flat", "Flat"]] },
  { key: "backdrop", label: "Background", options: [["plain", "Plain"], ["glow", "Glow"], ["grid", "Grid"]] },
  { key: "width", label: "Page width", options: [["centred", "Centred"], ["wide", "Full width"]] },
  { key: "nav", label: "Sidebar", options: [["full", "With names"], ["rail", "Icons only"]] },
  { key: "tone", label: "Sidebar colour", options: [["night", "Dark"], ["light", "Light"], ["accent", "Accent"]] },
  { key: "live", label: "Refresh by itself", options: [["on", "Every minute"], ["off", "Off"]] },
];

const subscribe = (cb: () => void) => { window.addEventListener("theme-change", cb); return () => window.removeEventListener("theme-change", cb); };
const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
function setDark(next: boolean) {
  if (next) document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme");
  try { localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* no storage */ }
  window.dispatchEvent(new Event("theme-change"));
}

function Segment({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="type-label mb-1.5 text-ink-faint">{label}</legend>
      <div className="flex gap-1 rounded-xl bg-line-soft p-1">
        {options.map(([v, name]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)} className={clsx("min-h-9 flex-1 rounded-lg px-2 text-[12px] font-semibold transition", value === v ? "bg-card text-ink shadow-card" : "text-ink-muted hover:text-ink")}>{name}</button>)}
      </div>
    </fieldset>
  );
}

/** The "Look" button and its panel. Every change shows straight away behind it. */
export function LookButton() {
  const [open, setOpen] = useState(false);
  const { look, set } = useLook();
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Change how the console looks" title="Change the look" className="flex size-9 items-center justify-center rounded-lg border border-line-strong bg-white text-ink-muted shadow-xs transition hover:border-oxblood hover:text-ink"><Palette className="size-4" aria-hidden /></button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Make it yours" className="look-dialog">
        <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
          <Segment label="Theme" value={dark ? "dark" : "light"} options={[["light", "Light"], ["dark", "Dark"]]} onPick={(v) => setDark(v === "dark")} />
          <fieldset>
            <legend className="type-label mb-2 text-ink-faint">Accent colour</legend>
            <div className="flex flex-wrap gap-2.5">
              {(Object.keys(SWATCH) as Look["accent"][]).map((a) => <button key={a} type="button" aria-label={a} title={a[0].toUpperCase() + a.slice(1)} aria-pressed={look.accent === a} onClick={() => set({ accent: a })} style={{ background: SWATCH[a] }} className={clsx("flex size-9 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-card transition hover:scale-110", look.accent === a && "ring-2 ring-ink")}>{look.accent === a && <Check className="size-4" aria-hidden />}</button>)}
            </div>
          </fieldset>
          {CHOICES.map((c) => <Segment key={c.key} label={c.label} value={look[c.key]} options={c.options} onPick={(v) => set({ [c.key]: v } as Partial<Look>)} />)}
          <button type="button" onClick={() => { set({ ...DEFAULT_LOOK, pins: look.pins }); setDark(false); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg text-[12.5px] font-semibold text-ink-muted hover:bg-line-soft hover:text-ink"><RotateCcw className="size-3.5" aria-hidden />Back to the standard look</button>
          <p className="text-[11.5px] text-ink-faint">Saved on this device only. Students and mentors see no change.</p>
        </div>
      </Dialog>
    </>
  );
}

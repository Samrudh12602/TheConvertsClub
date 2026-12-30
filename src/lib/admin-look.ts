/**
 * How the admin console looks and how the dashboard is arranged. Both are kept in cookies scoped to /admin, so the server can draw
 * the page the right way first time (no flash of the default look) and nothing is stored in the database.
 */
export const LOOK_COOKIE = "admin_look";
export const DASH_COOKIE = "admin_dash";

export const LOOK_OPTIONS = {
  accent: ["oxblood", "blue", "indigo", "plum", "amber", "graphite"],
  density: ["compact", "standard", "roomy"],
  corners: ["sharp", "soft", "round"],
  text: ["small", "standard", "large"],
  nav: ["full", "rail"],
  tone: ["night", "light", "accent"],
  width: ["centred", "wide"],
  backdrop: ["plain", "glow", "grid"],
  cards: ["raised", "flat"],
  live: ["on", "off"],
} as const;

type Options = typeof LOOK_OPTIONS;
export type Look = { [K in keyof Options]: Options[K][number] } & { pins: string[]; shut: string[] };

export const DEFAULT_LOOK: Look = { accent: "oxblood", density: "standard", corners: "soft", text: "standard", nav: "full", tone: "night", width: "centred", backdrop: "glow", cards: "raised", live: "on", pins: [], shut: [] };

const list = (s: string | undefined) => (s ? s.split("~").filter((x) => /^[\w /&-]{1,40}$/.test(x)) : []);

export function parseLook(raw: string | undefined | null): Look {
  const map = new Map((raw ?? "").split("|").map((p) => { const i = p.indexOf(":"); return [p.slice(0, i), p.slice(i + 1)] as const; }));
  const look: Look = { ...DEFAULT_LOOK, pins: list(map.get("pins")), shut: list(map.get("shut")) };
  for (const key of Object.keys(LOOK_OPTIONS) as (keyof Options)[]) {
    const v = map.get(key);
    if (v && (LOOK_OPTIONS[key] as readonly string[]).includes(v)) (look as unknown as Record<string, string>)[key] = v;
  }
  return look;
}

export const serializeLook = (l: Look) => [...(Object.keys(LOOK_OPTIONS) as (keyof Options)[]).map((k) => `${k}:${l[k]}`), `pins:${l.pins.join("~")}`, `shut:${l.shut.join("~")}`].join("|");

// ───────────── Dashboard layout ─────────────

export interface Placed { id: string; wide: boolean; shown: boolean }

/** Every dashboard widget, in the order and size a new admin sees them. */
export const WIDGETS: Placed[] = [
  { id: "hero", wide: true, shown: true },
  { id: "todo", wide: true, shown: true },
  { id: "today", wide: false, shown: true },
  { id: "running", wide: false, shown: true },
  { id: "messages", wide: true, shown: true },
  { id: "tiles", wide: true, shown: true },
  { id: "trend", wide: true, shown: true },
  { id: "selling", wide: false, shown: true },
  { id: "funnel", wide: false, shown: true },
  { id: "activity", wide: false, shown: true },
  { id: "notes", wide: false, shown: true },
  { id: "mocks", wide: false, shown: true },
  { id: "early", wide: false, shown: true },
  { id: "email", wide: false, shown: true },
  { id: "capacity", wide: false, shown: true },
  { id: "checklist", wide: false, shown: true },
];

export const PRESETS: { key: string; label: string; ids: string[] }[] = [
  { key: "default", label: "Standard", ids: WIDGETS.filter((w) => w.shown).map((w) => w.id) },
  { key: "today", label: "Today's work", ids: ["todo", "today", "running", "messages", "notes"] },
  { key: "money", label: "Money", ids: ["hero", "tiles", "trend", "selling", "funnel", "early"] },
  { key: "all", label: "Everything", ids: WIDGETS.map((w) => w.id) },
];

export function presetLayout(key: string): Placed[] {
  const preset = PRESETS.find((p) => p.key === key) ?? PRESETS[0];
  const byId = new Map(WIDGETS.map((w) => [w.id, w]));
  const on = preset.ids.map((id) => ({ ...byId.get(id)!, shown: true }));
  return [...on, ...WIDGETS.filter((w) => !preset.ids.includes(w.id)).map((w) => ({ ...w, shown: false }))];
}

/** "hero.w,today.h,-funnel.h": order, width, and a leading "-" for hidden. */
export const serializeLayout = (l: Placed[]) => l.map((w) => `${w.shown ? "" : "-"}${w.id}.${w.wide ? "w" : "h"}`).join(",");

export function parseLayout(raw: string | undefined | null): Placed[] {
  const known = new Map(WIDGETS.map((w) => [w.id, w]));
  const out: Placed[] = [];
  for (const part of (raw ?? "").split(",")) {
    const m = /^(-?)(\w+)\.([wh])$/.exec(part);
    if (m && known.delete(m[2])) out.push({ id: m[2], shown: m[1] !== "-", wide: m[3] === "w" });
  }
  // Widgets added since the layout was saved appear at the end, so nothing new is ever lost.
  return out.length ? [...out, ...known.values()] : WIDGETS.map((w) => ({ ...w }));
}

/** Writes a preference cookie from the browser. */
export function saveCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/admin; max-age=31536000; samesite=lax`;
}

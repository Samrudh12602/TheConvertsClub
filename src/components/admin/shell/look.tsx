"use client";

import { createContext, useContext, useState } from "react";
import { DEFAULT_LOOK, LOOK_COOKIE, saveCookie, serializeLook, type Look } from "@/lib/admin-look";

const Ctx = createContext<{ look: Look; set: (patch: Partial<Look>) => void }>({ look: DEFAULT_LOOK, set: () => undefined });
export const useLook = () => useContext(Ctx);

/** Applies the chosen look to everything inside it, and remembers changes. The styles live under [data-admin] in globals.css. */
export function LookProvider({ initial, children }: { initial: Look; children: React.ReactNode }) {
  const [look, setLook] = useState(initial);
  const set = (patch: Partial<Look>) => {
    const next = { ...look, ...patch };
    setLook(next);
    saveCookie(LOOK_COOKIE, serializeLook(next));
  };
  const attrs = { "data-accent": look.accent, "data-density": look.density, "data-corners": look.corners, "data-text": look.text, "data-nav": look.nav, "data-tone": look.tone, "data-width": look.width, "data-backdrop": look.backdrop, "data-cards": look.cards };
  return (
    <Ctx.Provider value={{ look, set }}>
      <div data-admin="" {...attrs} className="flex min-h-screen flex-col bg-paper text-ink md:flex-row">{children}</div>
    </Ctx.Provider>
  );
}

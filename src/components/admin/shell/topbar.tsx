"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import { Plus, RefreshCw, Search } from "lucide-react";
import { QUICK_ACTIONS } from "@/components/admin/shell/command";
import { INTRO } from "@/components/admin/shell/hero";
import { LookButton } from "@/components/admin/shell/look-panel";
import { ThemeToggle } from "@/components/portal/theme-toggle";
import { PageFilter } from "@/components/admin/shell/page-filter";
import { useLook } from "@/components/admin/shell/look";
import { adminPortal, resolveScreen } from "@/lib/portal-nav";

const EVERY = 60_000;
/** Don't pull the page out from under someone who is typing or has a pop-up open. */
const busy = () => document.hidden || Boolean(document.querySelector("dialog[open]")) || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");

function Live() {
  const router = useRouter();
  const { look } = useLook();
  const [pending, start] = useTransition();
  useEffect(() => {
    if (look.live === "off") return;
    const t = setInterval(() => { if (!busy()) start(() => router.refresh()); }, EVERY);
    return () => clearInterval(t);
  }, [router, look.live]);
  return (
    <button type="button" onClick={() => start(() => router.refresh())} title={look.live === "on" ? "Updates every minute. Click to update now." : "Click to update now"} aria-label="Update this page now" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 text-[11.5px] font-semibold text-ink-muted shadow-xs hover:border-oxblood hover:text-ink">
      <RefreshCw aria-hidden className={clsx("size-3.5", pending && "animate-spin")} />
      {look.live === "on" && <><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-teal" /><span className="hidden lg:inline">Live</span></>}
    </button>
  );
}

function NewMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", away); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-[12px] font-semibold text-white shadow-glow hover:brightness-110"><Plus aria-hidden className={clsx("size-4 transition-transform", open && "rotate-45")} />New</button>
      {open && (
        <div role="menu" className="absolute right-0 top-11 z-20 w-60 animate-scale-in rounded-xl border border-line bg-card p-1.5 shadow-pop">
          {QUICK_ACTIONS.map((a) => <Link key={a.label} role="menuitem" href={a.href} onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-ink-body no-underline hover:bg-oxblood-tint hover:text-oxblood hover:no-underline"><a.icon className="size-4" aria-hidden />{a.label}</Link>)}
        </div>
      )}
    </div>
  );
}

export function AdminTopbar({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const screen = resolveScreen(adminPortal, pathname);
  return (
    <header className="glass z-[20] flex md:sticky md:top-0 flex-wrap items-center gap-2.5 border-b border-line px-4 py-2.5 shadow-xs sm:px-5">
      <div className="min-w-0 flex-[1_1_160px]">
        {/* Tabs have a large heading of their own just below, so here the name stays small. Detail pages use this one. */}
        {screen?.sub && !INTRO[pathname] && pathname !== "/admin" && <p className="type-label mb-1 truncate text-ink-faint">{screen.sub}</p>}
        {INTRO[pathname] ? <p className="truncate text-[12.5px] font-semibold text-ink-muted">Admin <span aria-hidden className="text-ink-faint">/</span> <span className="text-ink">{screen?.title}</span></p> : pathname === "/admin" ? <p className="truncate font-display text-[19px] font-bold leading-[1.2] text-ink">{screen?.title}</p> : <h1 className="truncate font-display text-[19px] font-bold leading-[1.2] text-ink">{screen?.title}</h1>}
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        <PageFilter />
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-command-palette"))} className="hidden min-h-9 items-center gap-2 rounded-lg border border-line-strong bg-white px-2.5 text-[12px] text-ink-faint shadow-xs transition hover:border-oxblood hover:text-ink md:inline-flex" aria-label="Search the console">
          <Search aria-hidden className="size-3.5" /><span className="hidden xl:inline">Search</span><kbd className="rounded border border-line bg-surface px-1 text-[10px] font-semibold">⌘K</kbd>
        </button>
        <NewMenu />
        <Live />
        <ThemeToggle />
        <LookButton />
        {children}
      </div>
    </header>
  );
}

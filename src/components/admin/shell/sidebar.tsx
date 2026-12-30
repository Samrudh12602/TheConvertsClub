"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { ChevronDown, Menu, PanelLeftClose, PanelLeftOpen, Search, Star, X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo-mark";
import { NavIcon } from "@/components/portal/nav-icons";
import { useLook } from "@/components/admin/shell/look";
import { adminPortal, type NavItem } from "@/lib/portal-nav";

export function isActive(pathname: string, href: string, match: string[] = []) {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/") || match.some((m) => pathname.startsWith(m));
}

const Badge = ({ n, rail }: { n?: number; rail?: boolean }) => (n ? <span className={clsx("tnum flex-none rounded-full bg-[var(--nav-badge)] font-bold leading-none text-[var(--nav-badge-text)]", rail ? "absolute right-1 top-0.5 px-1 py-0.5 text-[9px]" : "px-1.5 py-1 text-[10px]")}>{n > 99 ? "99+" : n}</span> : null);

function Item({ it, count, rail, pinned, onPin }: { it: NavItem; count?: number; rail: boolean; pinned: boolean; onPin: () => void }) {
  const active = isActive(usePathname(), it.href, it.match);
  return (
    <li className="group/item relative">
      <Link href={it.href} aria-current={active ? "page" : undefined} title={rail ? it.label : undefined}
        className={clsx("relative flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] font-medium leading-[1.2] no-underline transition-colors duration-150 hover:no-underline", rail && "justify-center", active ? "bg-[var(--nav-active)] text-[var(--nav-strong)]" : "text-[var(--nav-text)] hover:bg-[var(--nav-hover)] hover:text-[var(--nav-strong)]")}>
        {active && <span aria-hidden className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--nav-mark)]" />}
        <NavIcon href={it.href} className="size-[17px] flex-none" />
        <span className={clsx("min-w-0 flex-1 truncate", rail && "sr-only")}>{it.label}</span>
        <Badge n={count} rail={rail} />
      </Link>
      {!rail && (
        <button type="button" onClick={onPin} aria-pressed={pinned} aria-label={pinned ? `Unpin ${it.label}` : `Pin ${it.label} to the top`} title={pinned ? "Unpin" : "Pin to the top"}
          className={clsx("absolute top-1/2 hidden -translate-y-1/2 rounded p-1 text-[var(--nav-text)] hover:text-[var(--nav-strong)] group-hover/item:block focus-visible:block", count ? "right-9" : "right-1.5")}>
          <Star className={clsx("size-3.5", pinned && "fill-current")} aria-hidden />
        </button>
      )}
    </li>
  );
}

const DOCK = ["/admin", "/admin/inbox", "/admin/scheduler", "/admin/mailbox"];

export function AdminSidebar({ counts }: { counts: Record<string, number> }) {
  const pathname = usePathname();
  const { look, set } = useLook();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const rail = look.nav === "rail";
  const all = adminPortal.groups.flatMap((g) => g.items);
  const pinned = look.pins.map((p) => all.find((i) => i.href === p)).filter((i) => i !== undefined);
  const pin = (href: string) => set({ pins: look.pins.includes(href) ? look.pins.filter((p) => p !== href) : [...look.pins, href] });
  const item = (it: NavItem, narrow: boolean) => <Item key={it.href} it={it} count={counts[it.href]} rail={narrow} pinned={look.pins.includes(it.href)} onPin={() => pin(it.href)} />;
  const nav = (narrow: boolean) => (
    <nav aria-label="Admin navigation" className="flex flex-1 flex-col gap-3">
      {pinned.length > 0 && (
        <div className="border-b border-[var(--nav-line)] pb-3">
          {!narrow && <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase leading-none tracking-[0.11em] text-[var(--nav-label)]">Pinned</p>}
          <ul className="flex flex-col gap-0.5">{pinned.map((it) => item(it, narrow))}</ul>
        </div>
      )}
      {adminPortal.groups.map((g) => {
        const label = g.label ?? "";
        const shut = !narrow && look.shut.includes(label);
        const hidden = shut ? g.items.reduce((n, i) => n + (counts[i.href] ?? 0), 0) : 0;
        return (
          <div key={label}>
            {!narrow && (
              <button type="button" aria-expanded={!shut} onClick={() => set({ shut: shut ? look.shut.filter((s) => s !== label) : [...look.shut, label] })} className="flex w-full items-center gap-2 rounded px-2 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.11em] text-[var(--nav-label)] hover:text-[var(--nav-strong)]">
                <span className="flex-1 text-left">{label}</span>
                <Badge n={hidden} />
                <ChevronDown aria-hidden className={clsx("size-3 transition-transform", shut && "-rotate-90")} />
              </button>
            )}
            {!shut && <ul className="mt-1 flex flex-col gap-0.5">{g.items.map((it) => item(it, narrow))}</ul>}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className={clsx("admin-nav hidden md:sticky md:top-0 md:flex md:h-screen md:flex-none md:flex-col md:overflow-y-auto md:transition-[width] md:duration-200", rail ? "md:w-[68px]" : "md:w-[232px]")}>
        <div className={clsx("flex items-center gap-2 pb-4 pt-5", rail ? "flex-col px-2" : "px-5")}>
          <Link href="/admin" className="flex min-w-0 flex-1 items-center gap-[9px] no-underline hover:no-underline" aria-label="Admin dashboard">
            <LogoMark tone={look.tone === "light" ? "color" : "paper"} className="h-7 w-auto flex-none" />
            {!rail && <span className="min-w-0"><span className="block font-display text-[13px] font-bold leading-[1.15] text-[var(--nav-strong)]">Converts Club</span><span className="block text-[10px] font-semibold uppercase leading-[1.3] tracking-[0.1em] text-[var(--nav-label)]">Admin console</span></span>}
          </Link>
          <button type="button" onClick={() => set({ nav: rail ? "full" : "rail" })} aria-label={rail ? "Show tab names" : "Shrink to icons"} title={rail ? "Show tab names" : "Shrink to icons"} className="rounded-lg p-1.5 text-[var(--nav-label)] hover:bg-[var(--nav-hover)] hover:text-[var(--nav-strong)]">{rail ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}</button>
        </div>
        <div className="flex flex-1 flex-col px-3 pb-5">
          {nav(rail)}
        </div>
      </aside>

      {/* Phone: a drawer for every tab, and a bar at the thumb for the four used most. */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setOpenAt(null)} className="absolute inset-0 bg-night/60 backdrop-blur-[2px]" />
          <div className="admin-nav absolute inset-y-0 left-0 flex w-[264px] animate-fade-in flex-col overflow-y-auto px-3 pb-24 pt-4">
            <button type="button" onClick={() => setOpenAt(null)} className="mb-2 self-end rounded-lg p-2 text-[var(--nav-text)]" aria-label="Close menu"><X className="size-5" aria-hidden /></button>
            {nav(false)}
          </div>
        </div>
      )}
      <nav aria-label="Quick tabs" className="admin-nav fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-[var(--nav-line)] px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
        {DOCK.map((href) => {
          const it = all.find((i) => i.href === href)!;
          const active = isActive(pathname, it.href, it.match);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={clsx("relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold no-underline hover:no-underline", active ? "text-[var(--nav-strong)]" : "text-[var(--nav-text)]")}>
              <NavIcon href={href} className="size-5" />{it.label}<Badge n={counts[href]} rail />
            </Link>
          );
        })}
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-command-palette"))} className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold text-[var(--nav-text)]"><Search className="size-5" aria-hidden />Search</button>
        <button type="button" onClick={() => setOpenAt(open ? null : pathname)} aria-expanded={open} className="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-semibold text-[var(--nav-text)]"><Menu className="size-5" aria-hidden />All tabs</button>
      </nav>
    </>
  );
}

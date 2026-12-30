"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { CornerDownLeft, GraduationCap, IndianRupee, Megaphone, Moon, Package, PenSquare, Search, Upload, UserPlus, Users, type LucideIcon } from "lucide-react";
import { adminSearchAction, type Found } from "@/app/admin/shell-actions";
import { NavIcon } from "@/components/portal/nav-icons";
import { adminPortal } from "@/lib/portal-nav";

export const QUICK_ACTIONS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Write an email", href: "/admin/mailbox?tab=mail&compose=1", icon: PenSquare },
  { label: "Send a broadcast", href: "/admin/communications", icon: Megaphone },
  { label: "Add a mentor", href: "/admin/mentors", icon: UserPlus },
  { label: "Add a product or coupon", href: "/admin/products", icon: Package },
  { label: "Upload a mock", href: "/admin/mocks", icon: Upload },
];

const ICON: Record<Found["kind"], LucideIcon> = { Student: GraduationCap, Mentor: Users, Product: Package, Order: IndianRupee };

interface Entry { key: string; section: string; label: string; sub?: string; icon: React.ReactNode; href: string | null }

/** Ctrl/Cmd-K: go to a tab, start something, or find a student, mentor, product or payment by name, email or phone. */
export function AdminCommand() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement | null>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [searching, setSearching] = useState(false);
  const [cursor, setCursor] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); } };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command-palette", onOpen); };
  }, []);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => { setOpen(false); setQ(""); setFound([]); setSearching(false); setCursor(0); latest.current++; };
  const go = (href: string) => { close(); router.push(href); };
  const type = (value: string) => {
    setQ(value); setCursor(0);
    if (timer.current) clearTimeout(timer.current);
    const mine = ++latest.current;
    if (value.trim().length < 2) { setFound([]); setSearching(false); return; }
    setSearching(true);
    timer.current = setTimeout(async () => {
      const r = await adminSearchAction(value).catch(() => []);
      if (mine === latest.current) { setFound(r); setSearching(false); }
    }, 250);
  };

  const run = (e: Entry) => {
    if (e.href) { go(e.href); return; }
    const dark = document.documentElement.getAttribute("data-theme") !== "dark";
    if (dark) document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* no storage */ }
    window.dispatchEvent(new Event("theme-change"));
    close();
  };

  const needle = q.trim().toLowerCase();
  const match = (s: string) => s.toLowerCase().includes(needle);
  const entries: Entry[] = [
    ...found.map((f, i) => { const I = ICON[f.kind]; return { key: `f${i}`, section: `${f.kind}s`, label: f.label, sub: f.sub, icon: <I className="size-[18px]" aria-hidden />, href: f.href }; }),
    ...adminPortal.groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label ?? "" }))).filter((i) => match(`${i.label} ${i.group}`)).map((i) => ({ key: i.href, section: "Tabs", label: i.label, sub: i.group, icon: <NavIcon href={i.href} className="size-[18px]" />, href: i.href })),
    ...QUICK_ACTIONS.filter((a) => match(a.label)).map((a) => ({ key: a.label, section: "Do something", label: a.label, icon: <a.icon className="size-[18px]" aria-hidden />, href: a.href })),
    ...(match("dark light theme") ? [{ key: "theme", section: "Do something", label: "Switch light / dark", icon: <Moon className="size-[18px]" aria-hidden />, href: null }] : []),
  ];
  const active = Math.min(cursor, Math.max(0, entries.length - 1));
  // Keep the highlighted line in view while the arrows move it.
  useEffect(() => { ref.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" }); }, [active, open]);

  return (
    <dialog ref={ref} onClose={close} onClick={(e) => { if (e.target === ref.current) close(); }} aria-label="Search the console"
      className="mx-auto mt-[10vh] w-[calc(100%-32px)] max-w-[580px] rounded-2xl border border-line bg-card p-0 text-ink shadow-pop backdrop:bg-night/55 backdrop:backdrop-blur-[3px] open:animate-scale-in">
      {open && (
        <div>
          <div className="flex items-center gap-2.5 border-b border-line px-4">
            <Search aria-hidden className={clsx("size-4", searching ? "animate-pulse text-oxblood" : "text-ink-faint")} />
            <input autoFocus value={q} onChange={(e) => type(e.target.value)} placeholder="Student name, email, phone, a tab or an action…" aria-label="Search the console"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setCursor((active + 1) % Math.max(1, entries.length)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((active - 1 + entries.length) % Math.max(1, entries.length)); }
                else if (e.key === "Enter" && entries[active]) { e.preventDefault(); run(entries[active]); }
              }}
              className="min-h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-faint md:text-[14px]" />
            <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-faint">Esc</kbd>
          </div>
          <ul className="max-h-[55vh] overflow-y-auto p-2">
            {entries.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-ink-faint">{searching ? "Searching…" : <>Nothing matches &ldquo;{q}&rdquo;.</>}</li>}
            {entries.map((e, n) => (
              <li key={e.key}>
                {e.section !== entries[n - 1]?.section && <p className="type-label px-3 pb-1.5 pt-2.5 text-ink-faint">{e.section}</p>}
                <button type="button" data-active={n === active || undefined} onMouseEnter={() => setCursor(n)} onClick={() => run(e)} className={clsx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors", n === active ? "bg-oxblood-tint text-oxblood" : "text-ink-body")}>
                  <span className="flex-none">{e.icon}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{e.label}</span>{e.sub && <span className="block truncate text-[11.5px] text-ink-faint">{e.sub}</span>}</span>
                  {n === active && <CornerDownLeft aria-hidden className="size-3.5 flex-none" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}

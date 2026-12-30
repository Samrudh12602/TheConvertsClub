import Link from "next/link";
import clsx from "clsx";

/** Filter chips with a count on each. `hot` marks one that needs attention. */
export function FilterTabs({ label, current, tabs }: { label: string; current: string; tabs: { id: string; label: string; href: string; count: number; hot?: boolean }[] }) {
  return (
    <nav className="admin-tabs -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5" aria-label={label}>
      {tabs.map((t) => (
        <Link key={t.id} href={t.href} prefetch={false} aria-current={current === t.id ? "page" : undefined}
          className={clsx("flex min-h-10 flex-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[12px] font-semibold no-underline hover:no-underline", current === t.id ? "bg-ink text-white shadow-card hover:text-white" : t.hot ? "border border-oxblood-line bg-oxblood-tint text-oxblood" : "border border-line bg-card text-ink-muted hover:border-ink")}>
          {t.label}<span className={clsx("tnum rounded-full px-1.5 py-0.5 text-[10.5px] leading-none", current === t.id ? "bg-white/20" : "bg-line-soft")}>{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}

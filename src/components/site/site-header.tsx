"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { ButtonLink } from "@/components/ui/button";
import { PORTAL_LABEL, type RoleName } from "@/lib/roles";
import { LogoMark } from "@/components/brand/logo-mark";
import { CAT_ON, SNAP_ON } from "@/lib/cat";
import { ABOUT_ON } from "@/lib/about-flag";

/** Pages already redesigned on the night base: they get the dark header. Add a path here when its page is converted. */
/** Every public page is now on the night base, so the header is dark everywhere in the public area. */
const DARK_PAGES = ["/", "/mocks", "/xat-mocks", "/guidance", "/packages", "/services", "/how-it-works", "/faq", "/mentors", "/results", "/contact", "/about", "/become-a-mentor", "/free-call", "/practice"];

const CAT_LINK = CAT_ON ? [{ href: "/cat-mocks", label: "CAT Mocks" }] : [];
const ABOUT_LINK = ABOUT_ON ? [{ href: "/about", label: "About" }] : [];
const SNAP_LINK = SNAP_ON ? [{ href: "/mocks", label: "SNAP Mocks" }] : [];

const NAV_SOON = [
  { href: "/", label: "Home" },
  { href: "/guidance", label: "1:1 Guidance" },
  { href: "/packages", label: "Interview prep · soon" },
  ...SNAP_LINK,
  ...CAT_LINK,
  { href: "/xat-mocks", label: "XAT Mocks" },
  ...ABOUT_LINK,
  { href: "/contact", label: "Contact" },
  { href: "/become-a-mentor", label: "Become a mentor" },
];

const NAV = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Interview prep" },
  { href: "/guidance", label: "1:1 Guidance" },
  { href: "/how-it-works", label: "How it works" },
  ...ABOUT_LINK,
  { href: "/mentors", label: "Mentors" },
  { href: "/results", label: "Results" },
  { href: "/faq", label: "FAQ" },
  ...SNAP_LINK,
  ...CAT_LINK,
  { href: "/xat-mocks", label: "XAT Mocks" },
  { href: "/become-a-mentor", label: "Become a mentor" },
];

export function SiteHeader({ account, comingSoon = false }: { account: { role: RoleName; home: string } | null; comingSoon?: boolean }) {
  const pathname = usePathname();
  // The menu is "open" only for the page it was opened on, so navigating closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  // The front page is a dark, immersive page, so its header is dark glass too.
  const dark = DARK_PAGES.some((d) => (d === "/" ? pathname === "/" : pathname.startsWith(d)));

  const links = (comingSoon ? NAV_SOON : NAV).map((n) => {
    const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "relative whitespace-nowrap rounded-[7px] px-[11px] py-2.5 text-[12.5px] leading-none no-underline transition-colors hover:no-underline lg:min-h-9",
          !dark && "hover:bg-line-soft",
          dark
            ? active ? "bg-white/12 font-semibold text-surface ring-1 ring-white/20" : "font-normal text-dark-soft hover:bg-white/10 hover:text-surface"
            : active ? "bg-white font-semibold text-ink shadow-card ring-1 ring-line" : "font-normal text-ink-muted hover:text-ink",
        )}
      >
        {n.label}
      </Link>
    );
  });

  return (
    <header className={clsx("sticky top-0 z-20 border-b shadow-xs", dark ? "border-white/10 bg-[rgba(11,9,7,0.72)] backdrop-blur-xl" : "glass border-line")}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 px-5 py-3">
        <Link href="/" className="mr-1.5 flex items-center gap-[9px] no-underline hover:no-underline" aria-label="The Converts Club, home">
          <LogoMark tone={dark ? "paper" : "color"} className="h-[30px] w-auto flex-none" />
          <span className={clsx("font-display text-sm font-bold leading-tight", dark ? "text-surface" : "text-ink")}>The Converts Club</span>
        </Link>

        <nav aria-label="Main" className="hidden flex-1 flex-nowrap gap-0.5 lg:flex">
          {links}
        </nav>

        <div className="ml-auto flex gap-2 lg:ml-0">
          <ButtonLink href={account ? account.home : "/login"} variant="secondary" size="sm" className="hidden sm:inline-flex">
            {account ? PORTAL_LABEL[account.role] : "Log in"}
          </ButtonLink>
          <ButtonLink href={comingSoon ? "/xat-mocks" : "/packages"} size="sm" data-track="header_cta">
            {comingSoon ? "XAT mocks" : "See packages"}
          </ButtonLink>
          <button
            type="button"
            className="inline-flex min-h-10 items-center rounded-lg border border-line-strong bg-white px-3 text-[12.5px] font-medium text-ink-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenAt(open ? null : pathname)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className={clsx("flex animate-fade-up flex-col gap-0.5 border-t px-5 py-3 lg:hidden", dark ? "border-white/10" : "border-line")}>
          {links}
          <Link href={account ? account.home : "/login"} className="rounded-[7px] px-[11px] py-2.5 text-[12.5px] leading-none text-ink-muted no-underline sm:hidden">
            {account ? PORTAL_LABEL[account.role] : "Log in"}
          </Link>
        </nav>
      )}
    </header>
  );
}

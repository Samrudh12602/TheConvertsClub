import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { INSTITUTES, type Institute } from "@/lib/interview-prep";

/**
 * An institute's own logo (taken from its website) on a tile in the colour the logo was made for, so it reads as the real mark and not a redraw.
 * Used only to say which institute a pack is about; the packages page says we are not affiliated with any institute.
 */
export function InstituteLogo({ i, height = 26, className }: { i: Institute; height?: number; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center justify-center rounded-xl px-3 py-2 ring-1 ring-black/10", className)} style={{ background: i.logo.bg }}>
      <Image src={i.logo.src} alt={i.name} width={i.logo.w} height={i.logo.h} style={{ height, width: "auto", maxWidth: "100%" }} />
    </span>
  );
}

/** The order the packs are named in whenever they appear together. */
const ORDER = ["gim", "spjimr", "glim"];
export const byLiveOrder = <T extends { id: string }>(list: T[]) => [...list].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

/**
 * "GIM Achievers Round packs · Live", "SPJIMR · Live", "GLIM · Live": a short status row with each institute's logo. Only the institutes whose
 * pack is actually on sale are passed in, so "Live" is always true.
 */
export function LivePacks({ institutes = INSTITUTES, className, onTrack = "live_pack" }: { institutes?: Institute[]; className?: string; onTrack?: string }) {
  const list = byLiveOrder(institutes);
  if (list.length === 0) return null;
  return (
    <ul className={clsx("flex flex-wrap items-center gap-2.5", className)} aria-label="Institute-round packs on sale now">
      {list.map((i) => (
        <li key={i.id}>
          <Link href="/packages#institutes" data-track={`${onTrack}_${i.id}`} className="group flex items-center gap-2.5 rounded-full bg-white/[0.07] py-1.5 pl-1.5 pr-3.5 no-underline ring-1 ring-white/15 transition hover:bg-white/[0.12] hover:no-underline hover:ring-gold/50">
            <InstituteLogo i={i} height={22} className="rounded-full px-3.5 py-1.5" />
            {i.id === "gim" && <span className="text-[12.5px] font-semibold leading-none text-surface">Achievers Round</span>}
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-teal-line"><span aria-hidden className="anim-pulse-soft size-1.5 rounded-full bg-teal" />Live</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

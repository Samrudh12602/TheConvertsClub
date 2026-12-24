import { Flame } from "lucide-react";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

/**
 * A slow ticker of the launch prices that are open right now, with the real seats left on each. Built from the live products, so it only ever shows
 * a price someone can actually get, and disappears when none are left.
 */
export function LaunchTicker({ all }: { all: CatalogProduct[] }) {
  const open = all.filter((p) => p.earlyBird && p.earlyBird.seatsLeft > 0 && !p.enrolledOnly && p.kind === "BUNDLE");
  if (open.length === 0) return null;
  const items = [...open].sort((a, b) => Number(b.slug === "gim-achievers-pack") - Number(a.slug === "gim-achievers-pack")).map((p) => ({ name: p.name, price: formatPaise(priceView(p).payablePaise), was: p.earlyBird ? formatPaise(p.pricePaise) : "", left: p.earlyBird!.seatsLeft }));
  const row = [...items, ...items];
  return (
    <div className="group relative flex items-stretch overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-gold/30" aria-label={`Launch prices open now: ${items.map((i) => `${i.name} ${i.price}, ${i.left} seats left`).join("; ")}`}>
      <span className="relative z-10 flex flex-none items-center gap-2 bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-4 py-3.5 font-display text-[12.5px] font-extrabold uppercase tracking-wide text-[#16130F]"><Flame className="size-4" aria-hidden />Launch prices</span>
      <div className="relative min-w-0 flex-1 overflow-hidden py-3.5 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <ul aria-hidden className="flex w-max animate-marquee gap-9 group-hover:[animation-play-state:paused]">
          {row.map((i, k) => (
            <li key={k} className="flex flex-none items-center gap-2.5 whitespace-nowrap text-[13.5px] text-dark-text">
              <span className="font-semibold text-surface">{i.name}</span>
              <span className="tnum font-display font-bold text-gold">{i.price}</span>
              <s className="tnum text-[12px] text-dark-muted">{i.was}</s>
              <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] font-bold leading-none text-teal-line">{i.left} left</span>
              <span className="ml-6 size-1.5 rounded-full bg-gold/70" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

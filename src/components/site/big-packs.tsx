import clsx from "clsx";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { Tilt3D } from "@/components/fx/tilt3d";
import { SaveLine } from "@/components/site/save-line";
import { Price, buyHref } from "@/components/site/price";
import { isMentorshipLine } from "@/lib/interview-prep";
import type { CatalogProduct } from "@/lib/pricing";

const GOLD_PRICE = "text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:font-extrabold [&_.font-display]:text-transparent";

/** The numbers a pack is sold on, biggest first: "6 PIs", "3 GDs", "2 WATs". Read from the pack's real credits. */
export function headlineChips(p: CatalogProduct): string[] {
  const n = (k: string) => p.credits.filter((c) => c.kind === k).reduce((t, c) => t + c.quantity, 0);
  const out: string[] = [];
  if (n("XAT_MOCK")) out.push(`${n("XAT_MOCK")} XAT mocks`);
  if (n("PI")) out.push(`${n("PI")} ${n("PI") === 1 ? "PI" : "PIs"}`);
  if (n("PANEL_PI")) out.push(n("PANEL_PI") === 1 ? "Panel PI" : `${n("PANEL_PI")} Panel PIs`);
  if (n("GD")) out.push(`${n("GD")} ${n("GD") === 1 ? "GD" : "GDs"}`);
  if (n("WAT")) out.push(`${n("WAT")} ${n("WAT") === 1 ? "WAT" : "WATs"}`);
  return out.slice(0, 4);
}

/** A pack's items as a check list. The WhatsApp + chat mentorship line gets its own icon and a stronger weight so it stands out. */
export function PackBullets({ includes, className }: { includes: readonly string[]; className?: string }) {
  return (
    <ul className={clsx("flex flex-col gap-3", className)}>
      {includes.map((b) => {
        const m = isMentorshipLine(b);
        return (
          <li key={b} className={clsx("flex items-start gap-3 text-[14px] leading-[1.55]", m ? "font-semibold text-surface" : "text-dark-text")}>
            <span className={clsx("mt-0.5 flex size-5 flex-none items-center justify-center rounded-full", m ? "bg-gold/25 text-gold" : "bg-white/10 text-gold")}>{m ? <MessageCircle className="size-3" aria-hidden /> : <Check className="size-3" aria-hidden />}</span>
            <span>{b}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * One pack as a wide card, the same layout as the college cards: a label, the name, the numbers it is sold on, the price with the price it replaces,
 * the launch price and seats left, what a mentor's code takes it to, then every item in the pack and the buy button.
 * The WhatsApp + chat mentorship line is in the list like any other item, with its own icon so it stands out.
 */
export function PackCard({ product: p, kicker, headline, summary, note, best, track, tall = false, priceMin = "min-h-[158px]" }: { product: CatalogProduct; kicker?: string; headline?: string; summary?: string; note?: string | null; best?: boolean; track: string; /** Reserve three lines for the summary so the price rows line up across a row of cards. */ tall?: boolean; priceMin?: string }) {
  return (
    <article className={clsx("glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 sm:p-7", best ? "beam ring-gold/60" : "ring-gold/25")}>
      <span aria-hidden className="absolute -right-12 -top-12 size-44 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative min-h-[26px]">{kicker && <span className={clsx("inline-block whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase leading-none tracking-wide", best ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]" : "bg-white/10 text-gold")}>{kicker}</span>}</div>
      <h3 className="relative mt-3 font-display text-[24px] font-bold leading-tight text-surface">{p.name}</h3>
      {headline && <p className="relative mt-1 text-[14px] font-bold leading-[1.4] text-gold">{headline}</p>}
      {summary && <p className={clsx("relative mt-2 text-[14px] leading-[1.6] text-dark-body", tall && "min-h-[81px]")}>{summary}</p>}
      <div className={clsx("relative mt-5 border-t border-white/10 pt-5", priceMin, GOLD_PRICE)}><Price product={p} className="text-[38px]" strikeSize="text-[16px]" strikeClassName="text-dark-muted" onDark /></div>
      <PackBullets includes={p.includes} className="relative mt-5 flex-1" />
      {note && <SaveLine text={note} className="relative mt-5" />}
      <ButtonLink href={buyHref(p)} variant="onDark" size="lg" className="relative mt-5 w-full rounded-xl py-3.5" data-track={track}>Get {p.name} <ArrowRight className="size-4" /></ButtonLink>
    </article>
  );
}

/** The big packs, two wide cards across (four in all). `notes` is each pack's "bought one by one … you save" line, worked out by the caller. */
export function BigPacksGrid({ packs, notes, track, className }: { packs: CatalogProduct[]; notes: Record<string, string | null>; track: string; className?: string }) {
  return (
    <div className={clsx("grid gap-6 md:grid-cols-2", className)}>
      {packs.map((p, i) => (
        <Reveal key={p.slug} delay={(i % 2) * 90} className="h-full">
          <Tilt3D className="h-full" max={4}>
            <PackCard product={p} best={p.slug === "call-convert"} kicker={p.slug === "call-convert" ? "Most bought" : p.badge ?? undefined} headline={headlineChips(p).slice(0, 4).join("  ·  ")} summary={p.summary} note={notes[p.slug]} track={`${track}_${p.slug}`} />
          </Tilt3D>
        </Reveal>
      ))}
    </div>
  );
}

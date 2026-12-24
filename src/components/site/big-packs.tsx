import clsx from "clsx";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { Tilt3D } from "@/components/fx/tilt3d";
import { MentorshipTag } from "@/components/site/mentorship-tag";
import { Price, buyHref } from "@/components/site/price";
import { plainIncludes } from "@/lib/interview-prep";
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

/**
 * The big multi-session packs as cards: the count of mock PIs and GDs is the headline, the price and (while seats last) the launch price sit under it,
 * and the WhatsApp + chat mentorship tag shows on every card. `notes` is each pack's "bought one by one … you save" line, worked out by the caller.
 */
export function BigPacksGrid({ packs, notes, track, className }: { packs: CatalogProduct[]; notes: Record<string, string | null>; track: string; className?: string }) {
  return (
    <div className={clsx("grid gap-5 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {packs.map((p, i) => {
        const best = p.slug === "call-convert";
        const line = headlineChips(p).slice(0, 3).join("  ·  ");
        return (
          <Reveal key={p.slug} delay={i * 90} className="h-full">
            <Tilt3D className="h-full">
              <article className={clsx("glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-5 ring-1", best ? "beam ring-gold/60" : "ring-white/10")}>
                {best && <span aria-hidden className="absolute -right-12 -top-12 size-40 rounded-full bg-gold/25 blur-3xl" />}
                <div className="relative min-h-[24px]">{(p.badge || best) && <span className={clsx("inline-block whitespace-nowrap rounded-full px-2.5 py-[5px] text-[10.5px] font-extrabold uppercase leading-none tracking-wide", best ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]" : "bg-white/10 text-gold")}>{best ? "Most bought" : p.badge}</span>}</div>
                <h3 className="relative mt-3 min-h-[54px] font-display text-[21px] font-bold leading-[1.2] text-surface">{p.name}</h3>
                <p className="relative mt-1 whitespace-nowrap text-[12.5px] font-bold leading-[1.4] text-gold">{line}</p>
                <div className={clsx("relative mt-4 min-h-[118px] border-t border-white/10 pt-4", GOLD_PRICE)}><Price product={p} className="text-[32px]" strikeClassName="text-dark-muted" onDark saveNote={notes[p.slug]} /></div>
                <MentorshipTag includes={p.includes} className="relative mt-4" />
                <ul className="relative mt-4 flex flex-1 flex-col gap-2">{plainIncludes(p.includes).slice(0, 4).map((b) => <li key={b} className="flex items-start gap-2.5 text-[12.5px] leading-[1.45] text-dark-text"><Check className="mt-0.5 size-3.5 flex-none text-gold" aria-hidden /><span>{b}</span></li>)}</ul>
                <ButtonLink href={buyHref(p)} variant="onDark" size="lg" className="relative mt-5 w-full rounded-xl py-3.5" data-track={`${track}_${p.slug}`}>Get this pack <ArrowRight className="size-4" /></ButtonLink>
              </article>
            </Tilt3D>
          </Reveal>
        );
      })}
    </div>
  );
}

import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { Head } from "@/components/site/home-v2";
import { PackCardDark } from "@/components/site/xat-v2";
import { EnrolledOnlyNote, Price, buyHref, buyLabel, isPubliclyPurchasable } from "@/components/site/price";
import { ReferralBanner } from "@/components/site/referral-banner";
import { getBundles, getSingles } from "@/lib/catalog";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Packages",
  description: "Season packages for GDPI prep, or buy a single mock, GD, WAT or SOP review.",
});
export const dynamic = "force-dynamic";
// Reads the visitor's referral cookie to show mentor-code prices, so this page renders per request.

export default async function PackagesPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Packages" />;
  const [bundles, singles] = await Promise.all([getBundles(), getSingles()]);
  return (
    <DarkPage eyebrow="Packages" lines={[{ text: "Pick a season package," }, { text: "or one session.", accent: true }]} sub="Buy a season package if you have multiple calls. Buy one session if you want to try us first." rail={[{ id: "top", label: "Start" }, { id: "season", label: "Season packages" }, { id: "single", label: "One session" }]}>
      <div className="mx-auto w-full max-w-[560px] rounded-2xl bg-card p-4 text-left text-ink shadow-pop"><ReferralBanner next="/packages" offerBox /></div>
      <section id="season" aria-labelledby="season-title" className="scroll-mt-24">
        <Head eyebrow="Season packages" id="season-title" title="The whole *season,* one price" center />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {bundles.map((b, i) => (
            <Reveal key={b.slug} delay={i * 80} className="h-full"><Tilt3D className="h-full"><PackCardDark product={b} best={i === 0} label={b.badge ?? undefined} title={b.name} subtitle={b.summary} bullets={b.includes} trackPrefix="pkg_buy" /></Tilt3D></Reveal>
          ))}
        </div>
      </section>
      <section id="single" aria-labelledby="single-title" className="scroll-mt-24">
        <Head eyebrow="Try us first" id="single-title" title="One session *at a time*" center />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {singles.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 6) * 60} className="h-full">
              <div className="glass-dark flex h-full flex-col gap-3 rounded-3xl p-5 ring-1 ring-white/10">
                <h3 className="text-[14px] font-semibold leading-[1.4] text-surface">{s.name}</h3>
                <div className="text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:text-transparent"><Price product={s} className="text-[26px]" strikeClassName="text-dark-muted" onDark /></div>
                {isPubliclyPurchasable(s) ? (
                  <ButtonLink href={buyHref(s)} variant="onDark" aria-label={buyLabel(s, "long")} className="mt-auto rounded-xl text-[13px]" data-track={`pkg_single_${s.slug}`}>{buyLabel(s)}</ButtonLink>
                ) : (
                  <EnrolledOnlyNote className="mt-auto rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-center text-[11.5px] leading-[1.4] text-dark-muted" />
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </DarkPage>
  );
}

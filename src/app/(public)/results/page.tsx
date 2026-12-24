import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { CountUp, Reveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/button";
import { ConvertsTiles } from "@/components/site/converts-tiles";
import { ReviewCard } from "@/components/site/review-card";
import { Head } from "@/components/site/home-v2";
import { getResults } from "@/lib/content";
import { ALSO_CONVERTED, TRACK_RECORD } from "@/lib/owner-profile";
import { REVIEWS, WINS } from "@/lib/reviews";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({ title: "Results and reviews", description: "Calls converted last season by students our founder mentored, and what they wrote afterwards." });
export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Results" />;
  const { stats, testimonials } = await getResults();
  return (
    <DarkPage
      eyebrow="Results and reviews"
      lines={[{ text: "Calls converted." }, { text: "In their words.", accent: true }]}
      sub="What students mentored by our founder converted last season, and the messages they sent afterwards."
      actions={<><ButtonLink href="/packages" size="lg" className="min-h-[56px] rounded-2xl px-7" data-track="results_hero_packs">See interview prep</ButtonLink><ButtonLink href="/guidance" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/25 bg-white/10 px-6 text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="results_hero_call">Book a guidance call</ButtonLink></>}
      rail={[{ id: "top", label: "Start" }, { id: "numbers", label: "Numbers" }, { id: "reviews", label: "Reviews" }]}
    >
      <section id="numbers" aria-labelledby="numbers-title" className="scroll-mt-24">
        <Head eyebrow="Last season" id="numbers-title" title="The *numbers.*" center />
        <ul className="mx-auto grid max-w-[720px] gap-4 sm:grid-cols-2">
          {TRACK_RECORD.map((t, i) => (
            <Reveal key={t.label} as="li" delay={i * 90} className="h-full">
              <div className="beam glass-dark relative flex h-full flex-col items-center gap-2 rounded-3xl px-6 py-8 text-center ring-1 ring-gold/40">
                <p className="tnum bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[64px] font-extrabold leading-none text-transparent"><CountUp value={t.n} />+</p>
                <p className="text-[15px] font-semibold leading-[1.4] text-surface">{t.label}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <div className="mt-4"><ConvertsTiles /></div>
        <p className="mt-5 text-center text-[13.5px] leading-[1.7] text-dark-body">Students also converted <span className="font-semibold text-gold">{ALSO_CONVERTED.join(" · ")}</span>.</p>
        {stats.length > 0 && (
          <ul className="mt-4 flex flex-wrap justify-center gap-4">
            {stats.map((r) => <li key={r.label} className="glass-dark w-[200px] rounded-3xl px-4 py-5 text-center ring-1 ring-white/10"><p className="tnum font-display text-[32px] font-extrabold leading-none text-gold">{r.value}</p><p className="mt-2 text-[12.5px] leading-normal text-dark-soft">{r.label}</p></li>)}
          </ul>
        )}
      </section>

      <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24">
        <Head eyebrow="Reviews" id="reviews-title" title="What students *wrote back.*" center />
        <div className="gap-5 sm:columns-2 lg:columns-3">
          {REVIEWS.map((r, i) => <div key={i} className="mb-5 break-inside-avoid"><ReviewCard review={r} /></div>)}
          {testimonials.map((t) => (
            <figure key={t.quote} className="glass-dark mb-5 break-inside-avoid rounded-3xl p-5 ring-1 ring-gold/25">
              <blockquote className="text-pretty text-[14.5px] leading-[1.65] text-surface">{t.quote}</blockquote>
              <figcaption className="mt-3 border-t border-white/10 pt-3 text-[12px] font-semibold text-gold">{t.who}</figcaption>
            </figure>
          ))}
        </div>
        <ul className="mt-1 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WINS.map((w) => <li key={w.tag} className="h-full [&>figure]:h-full"><ReviewCard review={w} /></li>)}
        </ul>
        <p className="mx-auto mt-6 max-w-[68ch] text-center text-[12px] leading-[1.7] text-dark-muted">Messages sent on WhatsApp to our founder, who mentored these students. Only first names are shown, and messages are trimmed and lightly tidied. Numbers are our founder&apos;s mentoring record. The Converts Club is independent and not affiliated with any college or institute.</p>
      </section>
    </DarkPage>
  );
}

import { freeTestHref } from "@/components/site/free-test";
import { currentUser } from "@/server/session";
import { FounderNote } from "@/components/site/founder";
import { HomeAnalysis, HomeConvert, HomeFinal, HomeHero, HomePath, HomePlan, HomePractice, HomeProof, HomeStart, HomeValues, type HomeData } from "@/components/site/home-v2";
import { HOME_FAQS } from "@/lib/home-content";
import { SnapBand } from "@/components/site/snap-sections";
import { listMocksFor } from "@/server/mocks";
import { gdpiComingSoon } from "@/server/site-mode";
import { DirectSpotlight, FaqTeaser, FinalCta, Hero, HowItWorks, MentorShowcase, PanelSpotlight, StatsStrip, TrialStrip } from "@/components/site/home-sections";
import { ProductTile } from "@/components/site/product-tile";
import { ReferralBanner } from "@/components/site/referral-banner";
import { Reveal } from "@/components/ui/motion";
import { getProduct, getProducts } from "@/lib/catalog";
import { faqs, getPublicMentors, steps } from "@/lib/content";
import { CAT_BUNDLE_SLUG, CAT_ON, CAT_TEN_SLUG, CAT_XAT_BUNDLE_SLUG, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_PACK_SLUG } from "@/lib/cat";
import { FEATURED_SLUG, priceView } from "@/lib/pricing";
import { getPolicy } from "@/lib/settings-db";
import { isMockSlug } from "@/server/student-kind";

// Reads the visitor's referral cookie to show mentor-code prices, so this page renders per request.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [soon, snapFive, snapTen, guideCall, guideStrategy, catPack, catBundle, catTriple, xatPack, snapXat, catXat] = await Promise.all([gdpiComingSoon(), getProduct("snap-mocks-5"), getProduct("snap-mocks-10"), getProduct("guidance-call"), getProduct("strategy-call"), CAT_ON ? getProduct(CAT_TEN_SLUG) : null, CAT_ON ? getProduct(CAT_BUNDLE_SLUG) : null, CAT_ON ? getProduct(TRIPLE_SLUG) : null, getProduct(XAT_PACK_SLUG), getProduct(SNAP_XAT_BUNDLE_SLUG), CAT_ON ? getProduct(CAT_XAT_BUNDLE_SLUG) : null]);
  const snap = { five: snapFive, ten: snapTen };
  if (soon) {
    // The front page while interview prep is "coming soon": mocks (SNAP and XAT, plus CAT when CAT_ON), one-to-one calls, and a coming-soon note.
    const { mocks } = await listMocksFor(null);
    const viewer = await currentUser();
    const d: HomeData = { freeHref: freeTestHref(viewer?.role === "STUDENT"), snapFive, snapTen, catPack, bundle: catBundle, triple: catTriple, xatPack, snapXat, catXat, guidance: guideCall, strategy: guideStrategy, live: { snap: mocks.filter((m) => m.exam === "SNAP" && !m.isTest && m.released).length, cat: CAT_ON ? mocks.filter((m) => m.exam === "CAT" && m.released).length : 0, xat: mocks.filter((m) => m.exam === "XAT" && m.released).length } };
    return (
      <div className="mx-auto flex max-w-[1120px] flex-col gap-10 px-5 pb-6 pt-5 sm:gap-12">
        <HomeHero d={d} />
        <HomePath />
        <HomeProof />
        <HomePractice d={d} />
        <FounderNote />
        <HomeAnalysis />
        <HomePlan d={d} />
        <HomeConvert />
        <HomeStart d={d} />
        <HomeValues />
        <FaqTeaser items={HOME_FAQS} />
        <HomeFinal d={d} />
      </div>
    );
  }
  const [products, featured, policy, how, questions, mentors] = await Promise.all([getProducts(), getProduct(FEATURED_SLUG), getPolicy(), steps(), faqs(), getPublicMentors()]);
  const trials = products.filter((p) => p.slug.startsWith("trial-")).sort((a, b) => a.pricePaise - b.pricePaise);
  const direct = products.filter((p) => p.withAdmin && !p.slug.startsWith("trial-"));
  const seats = direct.map((p) => p.earlyBird?.seatsLeft ?? 0);
  const cheapest = Math.min(...products.filter((p) => !p.enrolledOnly && !p.slug.startsWith("trial-") && !isMockSlug(p.slug)).map((p) => priceView(p).payablePaise));

  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pb-6 pt-5 sm:gap-10">
      <ReferralBanner next="/" />
      <Hero featured={featured} seatsLeft={seats.length ? Math.max(...seats) : null} feedbackHours={policy.feedbackDueHours} />
      <SnapBand p={snap} />
      <FounderNote />
      <TrialStrip trials={trials} />
      <StatsStrip feedbackHours={policy.feedbackDueHours} fromPaise={Number.isFinite(cheapest) ? cheapest : 9900} />
      <HowItWorks steps={how} />
      <PanelSpotlight product={products.find((p) => p.slug === "panel-pi") ?? null} />

      <section aria-labelledby="everything">
        <Reveal className="mb-5 max-w-[560px]">
          <p className="type-eyebrow text-oxblood">What we offer</p>
          <h2 id="everything" className="type-display mt-3 text-ink">Pick one session, or the whole season</h2>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.filter((p) => !p.withAdmin && !p.enrolledOnly && !p.slug.startsWith("trial-") && !isMockSlug(p.slug) && p.slug !== "panel-pi").map((p, i) => (
            <Reveal key={p.slug} delay={Math.min(i, 6) * 60} className="h-full"><ProductTile product={p} /></Reveal>
          ))}
        </div>
      </section>

      <DirectSpotlight items={direct} />
      <MentorShowcase mentors={mentors} />
      <FaqTeaser items={questions.slice(0, 5)} />
      <FinalCta />
    </div>
  );
}

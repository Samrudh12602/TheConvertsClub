import { FreeHelp } from "@/components/site/free-help";
import { freeTestHref } from "@/components/site/free-test";
import { currentUser } from "@/server/session";
import { FOUNDER_ON } from "@/lib/about-flag";
import { HomeAnalysis, HomeFaq, HomeFinal, HomeFounder, HomeGim, HomeInterview, HomePacks, HomeJourney, HomePlan, HomePractice, HomeProof, HomeStart, HomeTry, HomeValues, type HomeData } from "@/components/site/home-v2";
import { HomeHeroImmersive } from "@/components/fx/hero";
import { FactTicker, StatsBand } from "@/components/fx/strip";
import { MobileDock } from "@/components/fx/mobile-dock";
import { PageShell } from "@/components/fx/shell";
import { Kinetic } from "@/components/fx/bits";
import { ScrollProgress } from "@/components/site/fx";
import { formatPaise } from "@/lib/money";
import { homeFaqs } from "@/lib/home-content";
import { listMocksFor } from "@/server/mocks";
import { gdpiComingSoon } from "@/server/site-mode";
import { getProduct } from "@/lib/catalog";
import { CAT_BUNDLE_SLUG, CAT_ON, CAT_TEN_SLUG, CAT_XAT_BUNDLE_SLUG, SNAP_ON, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_PACK_SLUG } from "@/lib/cat";
import { INSTITUTES, SEASON_SLUGS } from "@/lib/interview-prep";
import { savingsNote } from "@/components/site/packages-v2";
import { getProducts } from "@/lib/catalog";
import { priceView } from "@/lib/pricing";

const RAIL_LIVE = [{ id: "top", label: "Start" }, { id: "gim", label: "GIM pack" }, { id: "packs", label: "Big packs" }, { id: "journey", label: "How it works" }, { id: "plan", label: "Plan" }, { id: "interview", label: "Interviews" }, ...(FOUNDER_ON ? [{ id: "founder", label: "Founder" }] : []), { id: "practice", label: "XAT mocks" }, { id: "try", label: "Try it" }, { id: "analysis", label: "Analysis" }, { id: "start", label: "Where to start" }, { id: "faq", label: "Questions" }, { id: "home-final", label: "Begin" }];
const RAIL_SOON = RAIL_LIVE.filter((r) => r.id !== "interview" && r.id !== "gim" && r.id !== "packs");

// Reads the visitor's referral cookie to show mentor-code prices, so this page renders per request.
export const dynamic = "force-dynamic";

/** The front page: one dark, immersive page. It follows what is on sale: XAT mocks, the one-to-one calls, and (once switched on) interview prep with the institute-round packs. */
export default async function HomePage() {
  const [all, soon, guideCall, guideStrategy, xatPack, snapFive, snapTen, snapXat, catPack, catBundle, catTriple, catXat, mockPi, starter, panel, gd, ...inst] = await Promise.all([
    getProducts(), gdpiComingSoon(), getProduct("guidance-call"), getProduct("strategy-call"), getProduct(XAT_PACK_SLUG),
    SNAP_ON ? getProduct("snap-mocks-5") : null, SNAP_ON ? getProduct("snap-mocks-10") : null, SNAP_ON ? getProduct(SNAP_XAT_BUNDLE_SLUG) : null,
    CAT_ON ? getProduct(CAT_TEN_SLUG) : null, CAT_ON ? getProduct(CAT_BUNDLE_SLUG) : null, CAT_ON ? getProduct(TRIPLE_SLUG) : null, CAT_ON ? getProduct(CAT_XAT_BUNDLE_SLUG) : null,
    getProduct("mock-pi"), getProduct("interview-starter"), getProduct("panel-pi"), getProduct("mock-gd"),
    ...INSTITUTES.map((i) => getProduct(i.slug)),
  ]);
  const { mocks } = await listMocksFor(null);
  const viewer = await currentUser();
  const d: HomeData = {
    freeHref: freeTestHref(viewer?.role === "STUDENT"), snapFive, snapTen, catPack, bundle: catBundle, triple: catTriple, xatPack, snapXat, catXat, guidance: guideCall, strategy: guideStrategy,
    live: { snap: SNAP_ON ? mocks.filter((m) => m.exam === "SNAP" && !m.isTest && m.released).length : 0, cat: CAT_ON ? mocks.filter((m) => m.exam === "CAT" && m.released).length : 0, xat: mocks.filter((m) => m.exam === "XAT" && m.released).length },
    soon, institutes: INSTITUTES.map((i, k) => ({ inst: i, p: inst[k] })), bigPacks: [], bigNotes: {}, mockPi, starter, panel, gd,
  };
  const bigPacks = SEASON_SLUGS.map((s) => all.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  d.bigPacks = bigPacks; d.bigNotes = Object.fromEntries(bigPacks.map((p) => [p.slug, savingsNote(p, all)]));
  const liveMocks = d.live.snap + d.live.xat + d.live.cat;
  return (
    <PageShell rail={soon ? RAIL_SOON : RAIL_LIVE}>
      <ScrollProgress />
      <HomeHeroImmersive freeHref={d.freeHref} guidancePrice={guideCall ? formatPaise(priceView(guideCall).payablePaise) : ""} interviewLive={!soon} institutes={d.institutes.filter((r) => r.p).map((r) => r.inst)} />
      <FactTicker />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-4 pt-16 sm:gap-32 sm:pt-24"><HomeGim d={d} /><HomePacks d={d} /></div>
      <HomeJourney d={d} />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-6 pt-16 sm:gap-32 sm:pt-24">
        <StatsBand live={liveMocks} interviewLive={!soon} />
        <HomePlan d={d} />
        <HomeInterview d={d} />
        <HomeProof />
      </div>
      <Kinetic />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-6 pt-14 sm:gap-32 sm:pt-20">
        {FOUNDER_ON && <HomeFounder />}
        <HomePractice d={d} />
      </div>
      <HomeTry d={d} />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-6 pt-14 sm:gap-32 sm:pt-20">
        <HomeAnalysis />
      </div>
      <div className="py-24 sm:py-32"><HomeStart d={d} /></div>
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-16 sm:gap-32 sm:pb-24">
        <HomeValues />
        <HomeFaq items={homeFaqs(!soon)} />
        <FreeHelp />
        <HomeFinal d={d} />
      </div>
      <MobileDock href={soon ? "/guidance" : "/packages"} label={soon ? "Book a guidance call" : "See interview prep"} />
    </PageShell>
  );
}

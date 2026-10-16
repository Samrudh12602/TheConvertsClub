import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaqTeaser } from "@/components/site/home-sections";
import { HomeAnalysis, HomeConvert, HomeFinal, HomeHero, HomePath, HomePlan, HomePractice, HomeProof, HomeStart, HomeValues, type HomeData } from "@/components/site/home-v2";
import { getProduct } from "@/lib/catalog";
import { CAT_BUNDLE_SLUG, CAT_TEN_SLUG, TRIPLE_SLUG } from "@/lib/cat";
import { HOME_FAQS } from "@/lib/home-content";
import { listMocksFor } from "@/server/mocks";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Front page draft", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** The proposed front page, shown to the admin only. The live front page is unchanged until this is approved. */
export default async function HomeDraft() {
  const viewer = await currentUser();
  if (viewer?.role !== "ADMIN") notFound();
  const [snapTest, snapFive, snapTen, catPack, bundle, triple, guidance, strategy, { mocks }] = await Promise.all([getProduct("snap-test-mock"), getProduct("snap-mocks-5"), getProduct("snap-mocks-10"), getProduct(CAT_TEN_SLUG), getProduct(CAT_BUNDLE_SLUG), getProduct(TRIPLE_SLUG), getProduct("guidance-call"), getProduct("strategy-call"), listMocksFor(null)]);
  const d: HomeData = { snapTest, snapFive, snapTen, catPack, bundle, triple, guidance, strategy, live: { snap: mocks.filter((m) => m.exam === "SNAP" && !m.isTest && m.released).length, cat: mocks.filter((m) => m.exam === "CAT" && m.released).length } };
  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-10 px-5 pb-6 pt-5 sm:gap-12">
      <div className="rounded-xl border border-gold-line bg-gold-tint px-4 py-2.5 text-center text-[12.5px] font-semibold text-gold-deep">Draft of the new front page. Only you can see this. The live front page has not changed.</div>
      <HomeHero d={d} />
      <HomePath />
      <HomeProof />
      <HomePractice d={d} />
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

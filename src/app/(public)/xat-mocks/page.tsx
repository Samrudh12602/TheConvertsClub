import type { Metadata } from "next";
import Link from "next/link";
import { freeTestHref } from "@/components/site/free-test";
import { HomeFaq } from "@/components/site/home-v2";
import { FeatureGridDark, FreeBandDark, SnapCatalogueV2, StepsDark } from "@/components/site/snap-v2";
import { XatAnalysisV2, XatFeaturesV2Items, XatHeroV2, XatPacksV2, XatShape, XatTry } from "@/components/site/xat-v2";
import { PageShell } from "@/components/fx/shell";
import { XAT_STEPS } from "@/lib/xat-content";
import { ButtonLink } from "@/components/ui/button";
import { getProduct } from "@/lib/catalog";
import { CAT_ON, CAT_XAT_BUNDLE_SLUG, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { XAT_FAQS } from "@/lib/xat-content";
import { listMocksFor } from "@/server/mocks";
import { currentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "XAT 2027 mocks",
  description: "Full-length XAT mocks in the real pattern: 95 questions in 3 hours with Decision Making, a 170-minute Part 1 and a 10-minute General Knowledge part. Instant analysis, worked solutions and a detailed PDF.",
};
export const dynamic = "force-dynamic";

const RAIL = [{ id: "top", label: "Start" }, { id: "shape", label: "The pattern" }, { id: "dm", label: "Try Decision Making" }, { id: "packs", label: "Packs" }, { id: "faq", label: "Questions" }];

export default async function XatMocksPage() {
  const [pack, snapXat, catXat, triple, { mocks }, viewer] = await Promise.all([getProduct(XAT_PACK_SLUG), getProduct(SNAP_XAT_BUNDLE_SLUG), CAT_ON ? getProduct(CAT_XAT_BUNDLE_SLUG) : null, CAT_ON ? getProduct(TRIPLE_SLUG) : null, listMocksFor(null), currentUser()]);
  const p = { pack, snapXat, catXat, triple };
  const student = viewer?.role === "STUDENT";
  const xat = mocks.filter((m) => m.exam === "XAT");
  return (
    <PageShell rail={RAIL}>
      <XatHeroV2 p={p} freeHref={freeTestHref(student)} />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-16 pt-14 sm:gap-32 sm:pb-24 sm:pt-20">
        {student && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-teal/15 px-5 py-3.5 text-[13.5px] text-teal-line ring-1 ring-teal/40"><span>Welcome back. Your mocks and analyses are in your account.</span><ButtonLink href="/student/mocks" size="sm" variant="onDark">Open my mocks</ButtonLink></div>}
        <FreeBandDark exam="XAT" facts={["95 questions", "3 hours, with Decision Making", "Full analysis and solutions"]} signedInStudent={student} href={freeTestHref(student)} />
        <XatShape />
        <XatTry />
        <XatPacksV2 p={p} />
        <FeatureGridDark id="xat-feat" eyebrow="Why these mocks" title="Practice that behaves *like the real thing.*" items={XatFeaturesV2Items()} />
        <XatAnalysisV2 />
        <StepsDark id="xat-how" steps={XAT_STEPS} />
        <SnapCatalogueV2 mocks={xat.map((m) => ({ id: m.id, title: m.title, isTest: m.isTest, questions: m.questions, durationMin: m.durationMin, released: m.released, releaseAt: m.releaseAt }))} planned={pack ? XAT_SERIES_TOTAL : 0} />
        <HomeFaq items={XAT_FAQS} />
        <p className="text-center text-[11.5px] leading-[1.6] text-dark-muted">XAT is conducted by XLRI, Jamshedpur. The Converts Club is an independent practice provider and is not affiliated with XLRI or XAT. These are practice papers: marks and percentiles are for practice and do not predict the real result. <Link href="/refunds" className="text-dark-soft underline">Refund policy</Link>.</p>
      </div>
    </PageShell>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CatAnalysisShowcase, CatFeatures, CatHero, CatHow, CatPacks, CatPattern } from "@/components/site/cat-sections";
import { FreeTestBand, freeTestHref } from "@/components/site/free-test";
import { FaqTeaser } from "@/components/site/home-sections";
import { SnapCatalogue } from "@/components/site/snap-sections";
import { ButtonLink } from "@/components/ui/button";
import { getProduct } from "@/lib/catalog";
import { CAT_BUNDLE_SLUG, CAT_ON, CAT_SERIES_TOTAL, CAT_TEN_SLUG, TRIPLE_SLUG } from "@/lib/cat";
import { CAT_FAQS } from "@/lib/cat-content";
import { listMocksFor } from "@/server/mocks";
import { currentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "CAT 2026 mocks",
  description: "Full-length CAT mocks in the real pattern: 68 questions, 120 minutes in three timed sections of 40 that switch by themselves, MCQ and type-in answers, +3 / −1. Instant analysis, worked solutions and a detailed PDF.",
};
export const dynamic = "force-dynamic";

export default async function CatMocksPage() {
  // CAT is closed for the season (see CAT_ON in lib/cat.ts): the page is kept, but sends visitors to the SNAP mocks.
  if (!CAT_ON) redirect("/mocks");
  const [pack, bundle, triple, { mocks }, viewer] = await Promise.all([getProduct(CAT_TEN_SLUG), getProduct(CAT_BUNDLE_SLUG), getProduct(TRIPLE_SLUG), listMocksFor(null), currentUser()]);
  const p = { pack, bundle, triple };
  const student = viewer?.role === "STUDENT";
  const cat = mocks.filter((m) => m.exam === "CAT");
  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-10 px-5 pb-6 pt-5">
      {viewer?.role === "STUDENT" && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-line bg-teal-tint px-4 py-3 text-[13px] text-ink-2"><span>Welcome back. Your mocks and analyses are in your account.</span><ButtonLink href="/student/mocks?exam=cat" size="sm">Open my CAT mocks</ButtonLink></div>}
      <CatHero p={p} freeHref={freeTestHref(student)} />
      <FreeTestBand exam="CAT" signedInStudent={student} />
      <CatPacks p={p} />
      <CatPattern />
      <CatFeatures />
      <CatAnalysisShowcase />
      <CatHow />
      <SnapCatalogue mocks={cat.map((m) => ({ id: m.id, title: m.title, isTest: m.isTest, questions: m.questions, durationMin: m.durationMin, released: m.released, releaseAt: m.releaseAt }))} planned={pack ? CAT_SERIES_TOTAL : 0} />
      <FaqTeaser items={CAT_FAQS} />
      <p className="text-center text-[11.5px] leading-[1.6] text-ink-faint">CAT is conducted by the Indian Institutes of Management. The Converts Club is an independent practice provider and is not affiliated with the IIMs. These are practice papers: marks and percentiles are for practice and do not predict the real result. Also sitting SNAP? See the <Link href="/mocks" className="underline">SNAP mocks</Link>. <Link href="/refunds" className="underline">Refund policy</Link>.</p>
    </div>
  );
}

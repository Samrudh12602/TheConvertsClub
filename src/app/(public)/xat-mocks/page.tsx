import type { Metadata } from "next";
import Link from "next/link";
import { FreeTestBand, freeTestHref } from "@/components/site/free-test";
import { XatFeatures, XatHero, XatHow, XatMarking, XatPacks, XatPattern } from "@/components/site/xat-sections";
import { FaqTeaser } from "@/components/site/home-sections";
import { SnapCatalogue } from "@/components/site/snap-sections";
import { ButtonLink } from "@/components/ui/button";
import { getProduct } from "@/lib/catalog";
import { CAT_XAT_BUNDLE_SLUG, SNAP_XAT_BUNDLE_SLUG, TRIPLE_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { XAT_FAQS } from "@/lib/xat-content";
import { listMocksFor } from "@/server/mocks";
import { currentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "XAT 2027 mocks",
  description: "Full-length XAT mocks in the real pattern: 95 questions in 3 hours with Decision Making, a 170-minute Part 1 and a 10-minute General Knowledge part. Instant analysis, worked solutions and a detailed PDF.",
};
export const dynamic = "force-dynamic";

export default async function XatMocksPage() {
  const [pack, snapXat, catXat, triple, { mocks }, viewer] = await Promise.all([getProduct(XAT_PACK_SLUG), getProduct(SNAP_XAT_BUNDLE_SLUG), getProduct(CAT_XAT_BUNDLE_SLUG), getProduct(TRIPLE_SLUG), listMocksFor(null), currentUser()]);
  const p = { pack, snapXat, catXat, triple };
  const student = viewer?.role === "STUDENT";
  const xat = mocks.filter((m) => m.exam === "XAT");
  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-10 px-5 pb-6 pt-5">
      {viewer?.role === "STUDENT" && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-line bg-teal-tint px-4 py-3 text-[13px] text-ink-2"><span>Welcome back. Your mocks and analyses are in your account.</span><ButtonLink href="/student/mocks?exam=xat" size="sm">Open my XAT mocks</ButtonLink></div>}
      <XatHero p={p} freeHref={freeTestHref(student)} />
      <FreeTestBand exam="XAT" signedInStudent={student} />
      <XatPacks p={p} />
      <XatPattern />
      <XatFeatures />
      <XatMarking />
      <XatHow />
      <SnapCatalogue mocks={xat.map((m) => ({ id: m.id, title: m.title, isTest: m.isTest, questions: m.questions, durationMin: m.durationMin, released: m.released, releaseAt: m.releaseAt }))} planned={pack ? XAT_SERIES_TOTAL : 0} />
      <FaqTeaser items={XAT_FAQS} />
      <p className="text-center text-[11.5px] leading-[1.6] text-ink-faint">XAT is conducted by XLRI, Jamshedpur. The Converts Club is an independent practice provider and is not affiliated with XLRI or XAT. These are practice papers: marks and percentiles are for practice and do not predict the real result. Also sitting CAT or SNAP? See the <Link href="/cat-mocks" className="underline">CAT mocks</Link> and the <Link href="/mocks" className="underline">SNAP mocks</Link>. <Link href="/refunds" className="underline">Refund policy</Link>.</p>
    </div>
  );
}

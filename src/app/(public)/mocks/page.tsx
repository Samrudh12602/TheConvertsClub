import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { freeTestHref } from "@/components/site/free-test";
import { HomeFaq } from "@/components/site/home-v2";
import { FreeBandDark, GdpiTeaserV2, SnapAnalysisV2, SnapCatalogueV2, SnapHeroV2, SnapHowV2, SnapPacksV2, SnapPaper, SnapWhy } from "@/components/site/snap-v2";
import { PageShell } from "@/components/fx/shell";
import { getProduct } from "@/lib/catalog";
import { SNAP_FAQS } from "@/lib/snap-content";
import { listMocksFor } from "@/server/mocks";
import { gdpiComingSoon } from "@/server/site-mode";
import { currentUser } from "@/server/session";
import { ButtonLink } from "@/components/ui/button";
import { SNAP_ON } from "@/lib/cat";

export const metadata: Metadata = {
  title: "SNAP 2026 mocks",
  description: "Full-length SNAP mocks on the real exam screen: 60 questions, 60 minutes, +1 / −0.25. Instant analysis of what went wrong, worked solutions and a detailed PDF.",
};
export const dynamic = "force-dynamic";

const RAIL = [{ id: "top", label: "Start" }, { id: "paper", label: "The paper" }, { id: "packs", label: "Packs" }, { id: "faq", label: "Questions" }];

/** SNAP is closed for the season (SNAP_ON in src/lib/cat.ts): the page and its components are kept, and the link goes to the XAT mocks. */
export default async function MocksPage() {
  if (!SNAP_ON) redirect("/xat-mocks");
  const [five, ten, { mocks }, soon, viewer] = await Promise.all([getProduct("snap-mocks-5"), getProduct("snap-mocks-10"), listMocksFor(null), gdpiComingSoon(), currentUser()]);
  const p = { five, ten };
  const student = viewer?.role === "STUDENT";
  return (
    <PageShell rail={RAIL}>
      <SnapHeroV2 freeHref={freeTestHref(student)} />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-16 pt-14 sm:gap-32 sm:pb-24 sm:pt-20">
        {student && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-teal/15 px-5 py-3.5 text-[13.5px] text-teal-line ring-1 ring-teal/40"><span>Welcome back. Your mocks and analyses are in your account.</span><ButtonLink href="/student/mocks" size="sm" variant="onDark">Open my mocks</ButtonLink></div>}
        <FreeBandDark exam="SNAP" facts={["60 questions", "60 minutes", "Full analysis and solutions"]} signedInStudent={student} href={freeTestHref(student)} />
        <SnapPaper />
        <SnapPacksV2 p={p} />
        <SnapWhy />
        <SnapHowV2 />
        <SnapAnalysisV2 />
        <SnapCatalogueV2 mocks={mocks.filter((m) => m.exam === "SNAP").map((m) => ({ id: m.id, title: m.title, isTest: m.isTest, questions: m.questions, durationMin: m.durationMin, released: m.released, releaseAt: m.releaseAt }))} planned={ten ? 10 : 0} />
        <HomeFaq items={SNAP_FAQS} />
        {soon && <GdpiTeaserV2 />}
        <p className="text-center text-[11.5px] leading-[1.6] text-dark-muted">SNAP is conducted by Symbiosis International (Deemed University). The Converts Club is an independent practice provider and is not affiliated with Symbiosis. These are practice papers: marks and percentiles are for practice and do not predict the real result. <Link href="/refunds" className="text-dark-soft underline">Refund policy</Link>.</p>
      </div>
    </PageShell>
  );
}

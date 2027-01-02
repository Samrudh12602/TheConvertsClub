import { FreeHelp } from "@/components/site/free-help";
import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import { ButtonLink } from "@/components/ui/button";
import { DarkPage } from "@/components/fx/dark-page";
import { VaultScene } from "@/components/fx/vault-scene";
import { AllPackagesList, FinderSection, InstituteSection, NeedsSection, PrepFaq, PrepFinal, PrepSteps, SeasonSection, SessionsSection } from "@/components/site/packages-v2";
import { ReferralBanner } from "@/components/site/referral-banner";
import { LivePacks } from "@/components/site/institute-logo";
import { LaunchTicker } from "@/components/site/launch-ticker";
import { INSTITUTES } from "@/lib/interview-prep";
import { getProducts } from "@/lib/catalog";
import { formatPaise } from "@/lib/money";
import { priceView } from "@/lib/pricing";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Interview prep and packages",
  description: "Mock interviews, group discussions, WAT and SOP reviews, in packs for freshers, work-ex, PI or GD practice, a panel, and institute-round packs. Low prices, written feedback on every session.",
});
export const dynamic = "force-dynamic";
// Reads the visitor's referral cookie to show mentor-code prices, so this page renders per request.

const RAIL = [{ id: "top", label: "Start" }, { id: "find", label: "Find my pack" }, { id: "season", label: "Big packs" }, { id: "institutes", label: "By college" }, { id: "needs", label: "For your need" }, { id: "sessions", label: "One session" }, { id: "faq", label: "Questions" }];

export default async function PackagesPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Packages" />;
  const all = await getProducts();
  const guidance = all.find((p) => p.slug === "guidance-call") ?? null;
  const live = INSTITUTES.filter((i) => all.some((p) => p.slug === i.slug));
  return (
    <DarkPage
      eyebrow="Interview prep"
      icon={<Trophy className="size-3.5" aria-hidden />}
      lines={[{ text: "Interview prep," }, { text: "built around you.", accent: true }]}
      sub="Four, six or more mock interviews with GDs included, packs for GIM, SPJIMR, GLIM, XLRI, XIM, IMT and TAPMI, and packs for freshers, work-ex, a panel or a call a week away. Personal mentorship on WhatsApp and chat comes with every pack. With people who converted. Low prices, in the open."
      actions={<><ButtonLink href="#find" size="lg" className="min-h-[56px] rounded-2xl px-7" data-track="prep_hero_find">Find my package</ButtonLink><ButtonLink href="/guidance" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/25 bg-white/10 px-6 text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="prep_hero_guidance">Book a guidance call{guidance ? ` · ${formatPaise(priceView(guidance).payablePaise)}` : ""}</ButtonLink><LivePacks institutes={live} onTrack="prep_hero_live" className="mt-1 w-full" /></>}
      scene={<VaultScene chips={["PI", "GD", "WAT", "SOP"]} center={<span className="flex size-[110px] items-center justify-center rounded-[30px] bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_20px_50px_rgba(201,143,42,0.5)]"><Trophy className="size-14" strokeWidth={2.2} /></span>} />}
      rail={RAIL}
    >
      <div className="flex flex-col gap-5"><LaunchTicker all={all} /><ReferralBanner next="/packages" offerBox tone="dark" /></div>
      <FinderSection all={all} />
      <SeasonSection all={all} />
      <InstituteSection all={all} />
      <NeedsSection all={all} />
      <AllPackagesList all={all} />
      <SessionsSection all={all} />
      <PrepSteps />
      <div id="faq" className="scroll-mt-24"><PrepFaq /></div>
      <FreeHelp />
      <PrepFinal guidance={guidance} />
    </DarkPage>
  );
}

import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { FaqSearch } from "@/components/fx/faq-search";
import { faqs as getFaqs } from "@/lib/content";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({ title: "FAQ", description: "Mentors, booking, rescheduling, recordings, refunds and privacy." });
export const dynamic = "force-dynamic";

export default async function FaqPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="The GDPI FAQ" />;
  const faqs = await getFaqs();
  return (
    <DarkPage narrow eyebrow="FAQ" lines={[{ text: "Questions," }, { text: "answered.", accent: true }]} sub="Mentors, booking, rescheduling, recordings, refunds and privacy. Search for a word, or scroll.">
      <FaqSearch items={faqs} />
    </DarkPage>
  );
}

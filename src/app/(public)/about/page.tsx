import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AboutPageV2 } from "@/components/site/about-v2";
import { ABOUT_ON } from "@/lib/about-flag";

export const metadata: Metadata = {
  title: "About",
  description: "How The Converts Club was built: mocks on the real exam screen, an analysis of what went wrong, and one-to-one calls.",
  robots: ABOUT_ON ? undefined : { index: false, follow: false },
};

/** Switched off for now: the page, AboutPageV2 and the founder data are all kept. Flip ABOUT_ON in src/lib/founder.ts to bring it back. */
export default function AboutPage() {
  if (!ABOUT_ON) redirect("/");
  return <AboutPageV2 />;
}

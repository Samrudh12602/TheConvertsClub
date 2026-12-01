import type { Metadata } from "next";
import { AboutPageV2 } from "@/components/site/about-v2";

export const metadata: Metadata = {
  title: "About the founder",
  description: "Meet Samrudh Dhaimodkar, an MBA student at SIBM Pune and former student mentor who built The Converts Club: mocks on the real exam screen, an analysis of what went wrong, and one-to-one calls.",
};

export default function AboutPage() {
  return <AboutPageV2 />;
}

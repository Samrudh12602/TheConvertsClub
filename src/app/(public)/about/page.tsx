import type { Metadata } from "next";
import { FounderPage } from "@/components/site/founder";

export const metadata: Metadata = {
  title: "About the founder",
  description: "Meet Samrudh Dhaimodkar, who built The Converts Club: mocks on the real exam screen, an analysis of what went wrong, and one-to-one calls.",
};

export default function AboutPage() {
  return <FounderPage />;
}

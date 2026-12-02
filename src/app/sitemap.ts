import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";
import { CAT_ON } from "@/lib/cat";
import { ABOUT_ON } from "@/lib/about-flag";

const PATHS = ["", "/mocks", ...(CAT_ON ? ["/cat-mocks"] : []), "/xat-mocks", ...(ABOUT_ON ? ["/about"] : []), "/guidance", "/packages", "/services", "/how-it-works", "/mentors", "/results", "/faq", "/contact", "/become-a-mentor", "/terms", "/privacy", "/refunds", "/mentor-agreement"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((p) => ({ url: `${appUrl()}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.6 }));
}

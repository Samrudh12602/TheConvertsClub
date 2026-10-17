import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";

const PATHS = ["", "/mocks", "/cat-mocks", "/xat-mocks", "/guidance", "/packages", "/services", "/how-it-works", "/mentors", "/results", "/faq", "/contact", "/become-a-mentor", "/terms", "/privacy", "/refunds", "/mentor-agreement"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((p) => ({ url: `${appUrl()}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.6 }));
}

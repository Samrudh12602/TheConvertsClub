import { BUSINESS } from "@/lib/business";

/**
 * Who is behind the site, shown on the home page, /about and /start. Only things that are true and already on the site are written here.
 * To make it stronger, fill in the optional fields below and redeploy: they show up on their own when they are set.
 *  - photo:        a file in /public, e.g. "/founder.jpg" (a plain portrait, square or close to it)
 *  - credentials:  short facts, e.g. ["MBA, <college>", "SNAP 99.x percentile"]; shown as chips under the name
 *  - story:        extra paragraphs in your own words (why you started, what you went through)
 */
export const FOUNDER = {
  name: "Samrudh Dhaimodkar",
  initials: "SD",
  role: `Founder, ${BUSINESS.brand}`,
  photo: null as string | null,
  credentials: [] as string[],
  story: [] as string[],
  headline: "Hi, I'm Samrudh. I built The Converts Club.",
  letter: [
    "A mock should tell you why you lost marks, not only what you scored. That one idea is behind everything on this site: the exam screen that behaves like the real one, the analysis you get the moment you submit, and a worked solution for every question.",
    "The Converts Club is new, and I run it myself. The mocks and the exam screen are built by us, the prices are on the page, and I would rather tell you a number is a practice number than invent a percentile.",
    "The one-to-one strategy calls and mock interviews are the part I take personally. If you write to us, the message reaches me.",
  ],
  promises: [
    "Prices in the open, no subscriptions, no auto-renewal",
    "Original practice papers, never leaked or copied",
    "Honest analysis: no made-up percentiles",
    "Independent: not affiliated with any exam body or college, and we say so",
  ],
} as const;

import { BUSINESS } from "@/lib/business";

/**
 * Who is behind the site, shown on the home page, /start and /about. Everything here comes from Samrudh's own public LinkedIn profile
 * (linkedin.com/in/samrudh-dhaimodkar-a7947617a) or is already on the site. To change a line, edit it here and redeploy.
 * No scores, percentiles or admission claims are made on purpose.
 */
/** The founder's name is not shown on the public site for now: it reads as the brand. Put the real name back here (and in business.ts) to show it again. */
export const FOUNDER = {
  name: BUSINESS.brand,
  initials: "TC",
  role: `Founder, ${BUSINESS.brand}`,
  /** The photo is kept out of the public site for now, in private-assets/founder.webp. To show it again, move it back to public/founder.webp. With no photo the founder sections show initials instead. */
  photo: null as string | null,
  linkedin: "https://www.linkedin.com/in/samrudh-dhaimodkar-a7947617a/",
  headline: "Hi, I built The Converts Club.",
  /** The short chips under the name. The first four show on the home page. */
  credentials: [
    "MBA, SIBM Pune (batch of 2027)",
    "Student mentor: 50+ mock PIs",
    "Summer intern, Reliance Industries",
    "BE, Goa Engineering College",
    "AI at IIT Ropar",
    "National winner, The Big Brand Theory",
  ] as string[],
  /** The first two paragraphs are the short version, used on the home page and /start. The rest are on /about. */
  letter: [
    "I'm an MBA student at SIBM Pune from Goa, and an engineer by training: a BE in IT from Goa Engineering College, and a minor in Artificial Intelligence from IIT Ropar. That is why I could build the exam screen, the analysis and this whole site myself.",
    "A mock should tell you why you lost marks, not only what you scored. That one idea is behind everything here: a screen that behaves like the real exam, the analysis you get the moment you submit, and a worked solution for every question.",
    "Before this, I spent a season as a student mentor at CATKing Educare: more than 50 mock personal interviews, group discussions, SOP reviews, and live SNAP mock papers worked through with aspirants, one to one. The strategy calls and mock interviews here come from that experience, and they are the part I take personally.",
    "The Converts Club is new, and I run it myself. The prices are on the page, and I would rather tell you a number is a practice number than invent a percentile. If you write to us, the message reaches me.",
    "One thing to be clear about: I study at SIBM Pune, but The Converts Club is my own independent project. It is not run by, or affiliated with, SIBM, Symbiosis or any exam body.",
  ],
  /** Numbers from my LinkedIn, shown as a strip on /about. */
  stats: [
    { n: "50+", t: "mock personal interviews taken as a mentor" },
    { n: "10+", t: "live SNAP mock papers worked through with aspirants" },
    { n: "1,000+", t: "students at the tech fest I organised in college" },
    { n: "14", t: "competitions run at Techfluence 2023" },
  ] as { n: string; t: string }[],
  /** What I personally do here. */
  doing: [
    { icon: "build", t: "I built the mocks and the screen", b: "The exam screen, the clock, the marking and the analysis are made by us, in the pattern of each exam." },
    { icon: "call", t: "I take the calls myself", b: "The one-to-one strategy calls and mock interviews are with me, not handed off." },
    { icon: "mail", t: "I read what you send", b: "Write to us through the contact page and the message reaches me." },
  ] as { icon: "build" | "call" | "mail"; t: string; b: string }[],
  /** The /about page: where I have been, newest first. */
  timeline: [
    { icon: "mba", when: "2025 to 2027", what: "MBA, Symbiosis Institute of Business Management, Pune", more: "Currently in the second year." },
    { icon: "mentor", when: "Dec 2025 to Mar 2026", what: "Student mentor, CATKing Educare", more: "50+ mock personal interviews, group discussions, SOP reviews and daily live GDPI sessions, plus 1:1 mentorship and live SNAP mock papers solved with aspirants." },
    { icon: "work", when: "Apr to May 2026", what: "Summer intern, Reliance Industries (Jio Institute)", more: "Web and content operations: a CMS knowledge repository, SEO blogs, video editing and analytics dashboards. Received a pre-placement offer." },
    { icon: "tech", when: "2020 to 2024", what: "BE, Goa Engineering College", more: "General Secretary of the IT department, organising Techfluence 2023 (14 competitions, 1,000+ participants), and President of the Debate Club." },
    { icon: "tech", when: "2024 to 2026", what: "Artificial Intelligence, IIT Ropar", more: "A minor in Artificial Intelligence." },
    { icon: "win", when: "Also", what: "National winner, The Big Brand Theory. Lean Six Sigma Green Belt.", more: "" },
  ] as { icon: "mba" | "mentor" | "work" | "tech" | "win"; when: string; what: string; more: string }[],
  promises: [
    "Prices in the open, no subscriptions, no auto-renewal",
    "Original practice papers, never leaked or copied",
    "Honest analysis: no made-up percentiles",
    "Independent: not affiliated with any exam body or college, and we say so",
  ],
} as const;

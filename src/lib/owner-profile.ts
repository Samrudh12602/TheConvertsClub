/**
 * The founder's profile, shown on the Mentors page only (see MENTORS_FOUNDER_ON in about-flag.ts). Everything here comes from the founder's own public
 * LinkedIn profile or is already on the site. The college he studies at and the coaching institute he mentored at are left out of the wording on purpose,
 * and the page says The Converts Club is independent. To change a line, edit it here and redeploy.
 */
export const OWNER = {
  name: "Samrudh Dhaimodkar",
  first: "Samrudh",
  role: "Founder, The Converts Club",
  photo: { src: "/founder.webp", w: 413, h: 531 },
  linkedin: "https://www.linkedin.com/in/samrudh-dhaimodkar-a7947617a/",
  headline: "Hi, I'm Samrudh. I built The Converts Club.",
  chips: [
    "100+ students mentored",
    "50+ converted their dream B-schools",
    "BE, Goa Engineering College",
    "Minor in AI, IIT Ropar",
    "Summer intern, Reliance Industries",
    "National winner, The Big Brand Theory",
  ],
  letter: [
    "I'm an MBA student from Goa and an engineer by training: a BE in IT from Goa Engineering College, and a minor in Artificial Intelligence from IIT Ropar. That is why I could build the exam screen, the analysis and this whole site myself.",
    "A mock should tell you why you lost marks, not only what you scored. That one idea is behind everything here: a screen that behaves like the real exam, the analysis you get the moment you submit, and a worked solution for every question.",
    "Before this, I mentored 100+ students one to one: mock personal interviews, group discussions, SOP reviews and live mock papers. More than 50 of them went on to convert their dream B-schools. The strategy calls and mock interviews here come from that experience, and they are the part I take personally.",
    "The Converts Club is new, and I run it myself. The prices are on the page, and I would rather tell you a number is a practice number than invent a percentile. If you write to us, the message reaches me.",
    "One thing to be clear about: The Converts Club is my own independent project. It is not run by, or affiliated with, any college, institute or exam body.",
  ],
  stats: [
    { n: 100, plus: true, t: "students mentored, one to one" },
    { n: 50, plus: true, t: "converted their dream B-schools" },
    { n: 1000, plus: true, t: "students at the tech fest I organised" },
    { n: 14, plus: false, t: "competitions run at Techfluence 2023" },
  ],
  doing: [
    { icon: "build", t: "I built the mocks and the screen", b: "The exam screen, the clock, the marking and the analysis are made by us, in the pattern of each exam." },
    { icon: "call", t: "I take the calls myself", b: "The one-to-one guidance and strategy calls, and the one-to-one mock interviews, are with me, not handed off." },
    { icon: "mail", t: "I read what you send", b: "Write to us through the contact page and the message reaches me." },
  ] as { icon: "build" | "call" | "mail"; t: string; b: string }[],
  /** The B-schools where the founder received interview calls or converted. */
  calls: [
    { school: "NMIMS", place: "Mumbai", status: "Converted" },
    { school: "SIBM", place: "Pune", status: "Converted" },
    { school: "GIM", place: "Goa", status: "Converted" },
    { school: "SCMHRD", place: "Pune", status: "Converted" },
  ] as { school: string; place: string; status: string }[],
  /** Mentees who converted, by B-school (each is "at least"). */
  menteeConverts: [
    { school: "GIM Goa", n: 10 },
    { school: "SIBM Pune", n: 10 },
    { school: "SCMHRD Pune", n: 5 },
    { school: "NMIMS Mumbai", n: 5 },
    { school: "GLIM and other Tier 2 B-schools", n: 10 },
  ] as { school: string; n: number }[],
} as const;

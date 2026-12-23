/**
 * Copy for the Interview prep & packages page: the institute rounds, and what each single session is (this replaces the old Services page).
 * Prices never live here: they come from the product table (Admin > Products). Only slugs, facts and wording are kept in code.
 *
 * Facts about an institute's process come from what the institute itself publishes (GIM's admission page) or from public reports, and are worded
 * carefully: processes change every year, so every card tells the student to check the institute's current notice. We are not affiliated with any
 * institute and the page says so.
 */

export interface Institute {
  id: string;
  /** Short mark shown on the 3D chips and cards. */
  short: string;
  /** How the institute is named in sentences and buttons. */
  label: string;
  name: string;
  place: string;
  /** Slug of the pack that prepares for this round. */
  slug: string;
  /** What the round is called on the card. */
  round: string;
  /** One line: why this round is different. */
  hook: string;
  /** What the institute says or has said about the stage (the facts side of the card). */
  how: string[];
  /** What our pack prepares you for (the plan side of the card). */
  prep: string[];
  /** Where the facts come from, shown under the card. */
  sourceNote: string;
  sourceHref?: string;
  /** The institute's own logo (taken from its website), shown on a tile in its own colours. `bg` is the tile colour the logo was made for. */
  logo: { src: string; w: number; h: number; bg: string };
  /** The three colleges promoted first (hero, home spotlight). The rest sit in the college-packs grid. */
  featured?: boolean;
}

export const INSTITUTES: Institute[] = [
  {
    id: "gim",
    featured: true,
    logo: { src: "/institutes/gim.png", w: 700, h: 208, bg: "#FFFFFF" },
    short: "GIM",
    label: "GIM",
    name: "Goa Institute of Management",
    place: "Goa",
    slug: "gim-achievers-pack",
    round: "Achievers Round",
    hook: "A profile-based round that looks at what you have done before it looks at your score.",
    how: [
      "A select group is invited to the Achievers Round, shortlisted on achievements in academics, sports, co-curricular activities or work, without looking at the CAT, XAT or GMAT score first.",
      "Interviews are held in Delhi, Goa, Bengaluru and Kolkata, and some candidates receive a spot offer.",
      "If you are not selected in this round, your score there is carried forward to the regular-round interviews.",
      "Shortlisted candidates also write an online Written Aptitude Test (WAT).",
    ],
    prep: [
      "Two mock PIs built around your own profile: every achievement you list, with the follow-up a panel would ask",
      "A WAT evaluation, because the written test comes with the round",
      "A strategy call on how to present your achievements and how to weigh a spot offer against the regular round",
    ],
    sourceNote: "From GIM's published PGDM admission process. Check GIM's current notice for this year's rules.",
    sourceHref: "https://gim.ac.in/admission/admission-process/pgdm",
  },
  {
    id: "spjimr",
    featured: true,
    logo: { src: "/institutes/spjimr.png", w: 211, h: 80, bg: "#FFFFFF" },
    short: "SPJ",
    label: "SPJIMR",
    name: "S P Jain Institute of Management and Research",
    place: "Mumbai",
    slug: "spjimr-interview-pack",
    round: "Profile-led interview",
    hook: "Shortlisting weighs your whole profile, so the interview is about you, not about the paper.",
    how: [
      "Shortlisted applicants are invited for an interview; selection weighs academics, test score, work experience and profile.",
      "The process has included a group interview and a written communication task alongside the personal interview, so practise all three.",
      "Applicants are asked to book an interview slot on the portal once shortlisted.",
    ],
    prep: [
      "A group discussion batch, to practise being heard without talking over people",
      "Two mock PIs on your profile: academics, work-ex gaps, why this programme and why now",
      "A WAT evaluation for the written part",
    ],
    sourceNote: "From SPJIMR's public admission information and reports from past candidates. Check SPJIMR's current notice for this year's stages.",
  },
  {
    id: "glim",
    featured: true,
    logo: { src: "/institutes/glim.png", w: 150, h: 118, bg: "#FFFFFF" },
    short: "GLIM",
    label: "GLIM",
    name: "Great Lakes Institute of Management",
    place: "Chennai · Gurgaon",
    slug: "glim-interview-pack",
    round: "Video and personal interview",
    hook: "Your test score gets you in the door. The interview decides the rest.",
    how: [
      "Admission is based on academics and a valid test score, followed by an interview.",
      "The interview can be a video interview or a personal interview, so you may have to speak well to a camera as well as across a table.",
      "Calls come in cycles, so there is a rush of interviews in a short window.",
    ],
    prep: [
      "Two full mock interviews: one on camera, with a strict clock, and one as a conversation across a table",
      "Written feedback on each, with the answers that worked and the ones that did not",
      "A short list of questions to rehearse again before the real call",
    ],
    sourceNote: "From public reports of GLIM's process. Check GLIM's current notice for this year's format.",
  },
  {
    id: "xlri",
    short: "XLRI",
    label: "XLRI",
    name: "XLRI Xavier School of Management",
    place: "Jamshedpur",
    slug: "xlri-interview-pack",
    logo: { src: "/institutes/xlri.png", w: 380, h: 168, bg: "#FFFFFF" },
    round: "GD and personal interview",
    hook: "Shortlisting looks at more than your XAT score, so the interview is where your whole profile gets examined.",
    how: [
      "XLRI says it considers the XAT percentile, your past academic record and relevant work experience when it shortlists.",
      "Shortlisted candidates are called for a Personal Interview. Past years have also included a group discussion and a written or essay task, so be ready for all three.",
      "Reports from past candidates describe follow-up questions on academics, work-ex and why this programme.",
    ],
    prep: [
      "Two mock PIs on your profile, with the cross-questioning on academics, work-ex and why XLRI",
      "A GD/GE batch for the group stage",
      "A WAT evaluation for the written task",
      "A strategy call on how to present your profile",
    ],
    sourceNote: "From XLRI's published admission information and reports from past candidates. Check XLRI's current notice for this year's stages.",
  },
  {
    id: "xim",
    short: "XIM",
    label: "XIM",
    name: "XIM University, Bhubaneswar",
    place: "Bhubaneswar",
    slug: "xim-interview-pack",
    logo: { src: "/institutes/xim.png", w: 360, h: 360, bg: "#FFFFFF" },
    round: "Personal interview",
    hook: "Shortlisted on your score and academics first, then interviewed in the city you are allotted.",
    how: [
      "For its MBA programmes XIM shortlists on an accepted test score (XAT, CAT, GMAT or XGMT) and at least 55% marks in graduation.",
      "XIM's published selection procedure for these programmes is a Personal Interview. Reports from some years also mention a group discussion.",
      "You can choose up to three interview cities, but you must appear in the city you are finally allotted.",
    ],
    prep: [
      "Two mock PIs: academics, work-ex, why management and why XIM",
      "A GD/GE batch, in case a group stage is part of your cycle",
    ],
    sourceNote: "From XIM University's published admission FAQ. Check XIM's current notice for this year's stages.",
    sourceHref: "https://xim.edu.in/admission/pg-faq/",
  },
  {
    id: "imt",
    short: "IMT",
    label: "IMT Ghaziabad",
    name: "Institute of Management Technology, Ghaziabad",
    place: "Ghaziabad",
    slug: "imt-interview-pack",
    logo: { src: "/institutes/imt.png", w: 392, h: 132, bg: "#FFFFFF" },
    round: "Critical Thinking Test and interview",
    hook: "A written reasoning test and a personal interview both count, on top of your score.",
    how: [
      "IMT shortlists applicants on a CAT, XAT or GMAT score.",
      "Shortlisted applicants then take a Critical Thinking Test and a Personal Interview (CTPI), in the city they choose.",
      "Reports put the entrance score as the largest share of the final weight, with the interview and the critical thinking test making up the rest.",
    ],
    prep: [
      "Two mock PIs on your profile, current affairs and why IMT",
      "A WAT evaluation: the closest written practice we run to structuring an argument under time, which the critical thinking test also rewards",
    ],
    sourceNote: "From IMT Ghaziabad's published PGDM admission page and reports from past candidates. Check IMT's current notice for this year's stages.",
    sourceHref: "https://www.imt.edu/admissions/pgdm/",
  },
  {
    id: "tapmi",
    short: "TAPMI",
    label: "TAPMI",
    name: "T A Pai Management Institute",
    place: "Manipal · Bengaluru",
    slug: "tapmi-interview-pack",
    logo: { src: "/institutes/tapmi.png", w: 318, h: 94, bg: "#FFFFFF" },
    round: "GD and personal interview",
    hook: "Two stages after the shortlist, and both reward a clear head under cross-questioning.",
    how: [
      "Shortlisted candidates take part in a Group Discussion and a Personal Interview.",
      "TAPMI says it refines this process every year and tells shortlisted candidates about any change.",
      "The GD and PI are held in several cities, including Delhi, Mumbai, Kolkata, Bengaluru, Chennai, Hyderabad and Manipal.",
    ],
    prep: [
      "Two mock PIs, with cross-questioning on gaps, scores and work-ex",
      "Two GD/GE batches, to practise being heard without talking over people",
    ],
    sourceNote: "From TAPMI's published admissions page. Check TAPMI's current notice for this year's process.",
    sourceHref: "https://www.tapmi.edu.in/admissions/",
  }
];

/** The packages built around a need, in the order they are shown. `who` is the "for" line on the card. Prices and contents come from the product table. */
export const NEED_PACKS: { slug: string; who: string }[] = [
  { slug: "interview-starter", who: "Just starting" },
  { slug: "interview-sprint", who: "A call within a week" },
  { slug: "fresher-kit", who: "Freshers" },
  { slug: "workex-kit", who: "With work experience" },
  { slug: "pi-power-pack", who: "PI is your weak spot" },
  { slug: "gd-sprint", who: "GD is your weak spot" },
  { slug: "written-round-kit", who: "WAT and SOP rounds" },
  { slug: "panel-ready", who: "Facing a panel" },
];
/** The big multi-session packs, for anyone who wants every round covered: the count of mock PIs is the headline. */
export const SEASON_SLUGS = ["six-rounds-pack", "call-convert", "call-convert-plus", "score-to-call"];

/** What each single session is: the old Services page, merged into the packages page. Keyed by product slug. */
export interface SessionInfo { slug: string; title: string; mins: string; what: string; you: string }

export const SESSION_INFO: SessionInfo[] = [
  { slug: "mock-pi", title: "Mock PI", mins: "1 hour", what: "A mentor who has your profile in front of them. You choose a focus: HR, academics, stress, institute final, current affairs or cross-questioning.", you: "Written feedback within 24 hours" },
  { slug: "panel-pi", title: "Panel PI", mins: "1 hour", what: "Three interviewers on one panel, the closest thing to the real interview, with a live debrief.", you: "One combined feedback report" },
  { slug: "pi-one-to-one", title: "One-to-one mock interview", mins: "1 hour", what: "A full mock PI taken directly by an expert from our team, when you want the toughest read.", you: "Written feedback within 24 hours" },
  { slug: "mock-gd", title: "Mock GD / GE", mins: "Batch of 8", what: "Eight people, a live topic and a moderator who interrupts the way a real panel does.", you: "Individual notes, not a group verdict" },
  { slug: "wat", title: "WAT evaluation", mins: "Upload", what: "Upload your essay. It is marked on structure, argument, balance and conclusion, and the paragraph that let you down is rewritten.", you: "24-hour turnaround" },
  { slug: "sop-detailed", title: "Detailed SOP review", mins: "Upload", what: "Line edits and a rewritten paragraph, so your statement of purpose reads like you on your best day.", you: "Written review" },
  { slug: "sop-basic", title: "Basic SOP review", mins: "Upload", what: "Structure, tone and red flags in your statement of purpose.", you: "Written review" },
  { slug: "strategy-call", title: "Strategy call", mins: "45 minutes", what: "A one-to-one plan: which calls to prioritise, what to drop, and what your profile can carry.", you: "A plan you can follow" },
  { slug: "quick-guidance", title: "Quick guidance", mins: "45 minutes", what: "One call with a mentor and an honest answer about where you stand, for anyone unsure what they need.", you: "A clear next step" },
  { slug: "guidance-call", title: "Guidance call", mins: "30 minutes", what: "An honest read on where you stand and the next step, for anyone not sure what they need.", you: "A clear next step" },
];

export const PREP_FAQS = [
  { q: "Which package should I buy?", a: "If you have an interview from a particular institute, buy that institute's pack. If you do not have a call yet, the Interview Starter is the place to begin, and there are packs for freshers, for people with work experience, for GD or PI practice, for a panel, and for a call that is a week away. If you want the whole season covered, Call Convert and Call Convert Plus cover every round. Not sure? A 30-minute guidance call (₹199) will tell you." },
  { q: "Who takes the mock interviews?", a: "Mentors on our team who converted at business schools themselves. Every mentor is screened and does a trial mock before taking a paid session." },
  { q: "Is the institute pack run by that institute, or by someone who studied there?", a: "No. We are an independent practice provider and are not affiliated with any institute. The packs are built from what each institute publishes about its process and from the experience of people who have been through interviews. Processes change every year, so always read the institute's own notice." },
  { q: "Can I pick my mentor?", a: "Not directly. We assign based on your focus area and who has a free slot. If a session went well, ask and we will usually put you with the same person again." },
  { q: "How soon can I book after paying?", a: "Straight away. Your credits land as soon as payment is confirmed, and you pick slots from your dashboard." },
  { q: "What if I need to reschedule?", a: "Free up to 12 hours before the session, up to twice. After that the credit is used. A Panel PI cannot be moved once booked." },
  { q: "Is there a refund?", a: "Within 48 hours of purchase, if you have not used a credit. After that, unused credits can be converted but not refunded. The refund policy has the details." },
];

/** What a bundle's credits would cost as separate sessions, so the page can show an honest "saves" line (never an invented MRP). */
export const SEPARATE_SLUG: Record<string, string> = {
  PI: "mock-pi",
  GD: "mock-gd",
  WAT: "wat",
  SOP_BASIC: "sop-basic",
  SOP_DETAILED: "sop-detailed",
  STRATEGY: "strategy-call",
  PANEL_PI: "panel-pi",
};

/** What one XAT mock costs when the 15-pack is bought on its own: used so a pack that includes the 15 mocks can show an honest "bought one by one" total. */
export const XAT_MOCK_PACK = { slug: "xat-mocks-15", count: 15 } as const;

/**
 * Personal mentorship on WhatsApp and chat comes with every pack (not with a single session). It is written as one line of `includes` in the product,
 * so it shows on the checkout and the receipt as well; the pack cards pull it out and show it as a tag instead of a bullet.
 */
export const MENTORSHIP_LINE = "Personalised mentorship on WhatsApp and chat until your last interview (up to 60 days)";
export const MENTORSHIP_TAG = "WhatsApp + chat mentorship";
export const isMentorshipLine = (s: string) => /whatsapp/i.test(s);
export const hasMentorship = (includes: readonly string[]) => includes.some(isMentorshipLine);
/** The product's bullets without the mentorship line (which is shown as a tag). */
export const plainIncludes = (includes: readonly string[]) => includes.filter((b) => !isMentorshipLine(b));

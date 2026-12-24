/**
 * The founder's card on the Mentors page (see MENTORS_FOUNDER_ON in about-flag.ts), and the converts listed under the mentors. The numbers are the
 * founder's own. The founder's personal interview calls are left off the page on purpose. To change a line, edit it here and redeploy.
 */
export const OWNER = {
  name: "Samrudh Dhaimodkar",
  role: "Founder",
  photo: { src: "/founder.webp", w: 413, h: 531 },
  linkedin: "https://www.linkedin.com/in/samrudh-dhaimodkar-a7947617a/",
  bio: "Engineer from Goa and an MBA student. Has mentored 100+ students one to one, and 50+ of them converted their dream B-schools.",
  chips: ["BE, Goa Engineering College", "Minor in AI, IIT Ropar", "National winner, The Big Brand Theory"],
} as const;

/** Calls we helped students convert last season, by B-school (each is "at least"). */
export const LAST_SEASON_CONVERTS: { school: string; n: number }[] = [
  { school: "GIM Goa", n: 10 },
  { school: "SIBM Pune", n: 10 },
  { school: "SCMHRD Pune", n: 5 },
  { school: "NMIMS Mumbai", n: 5 },
  { school: "GLIM and other Tier 2 B-schools", n: 10 },
];

/** The founder's track record as a mentor (each is "at least"). */
export const TRACK_RECORD: { n: number; label: string }[] = [
  { n: 100, label: "students mentored one to one" },
  { n: 50, label: "of them converted their dream B-schools" },
];
/** Also named in students' messages, beyond the counts above. */
export const ALSO_CONVERTED = ["XLRI", "SIBM Bengaluru", "IMT Hyderabad", "IFMR"];

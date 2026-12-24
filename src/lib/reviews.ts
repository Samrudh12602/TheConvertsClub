/**
 * What students wrote on WhatsApp last season to the founder, who mentored them. Shown on the Results page.
 *
 * Rules for this list: the students' own words only, with first names only, and only where the chat shows who wrote it. No photos, numbers,
 * letters or swearing. Messages may be trimmed (greetings removed) and punctuation tidied, never reworded. `tag` names a college only where the chat itself names it. Take one down here if a student asks.
 */
export interface Review { name?: string; tag: string; when?: string; messages: string[] }

/** The longer notes, shown first. */
export const REVIEWS: Review[] = [
  { name: "Apurv", tag: "SIBM Pune · Converted", when: "February 2026", messages: ["Got my SIBM Pune results today, wanted to let you know that I have converted the call.", "Thank you so much for your guidance in my interview prep, very grateful 😁❤️"] },
  { tag: "SIBM Pune · Interview prep", messages: ["Thank you so much for training and guiding me for the SIBM Pune interview. Your support and feedback really boosted my confidence.", "I'm truly grateful for your time and encouragement! ☺️"] },
  { tag: "After a mock PI", when: "February 2026", messages: ["Actually after your mock PI only, I started preparing seriously… Tab tak I was taking the interviews very lightly…", "You gave me that much needed reality check"] },
  { name: "Soumaditya", tag: "IMT Hyderabad · IFMR · NMIMS", when: "March 2026", messages: ["Thank you sm bhaiya… aapne interview ready bnaya tha", "Genuinely thank you for the guidance", "Bhaiya mera IFMR convert ho gya"] },
  { name: "Saharsh", tag: "SIBM · Converted", messages: ["Merit list me aa gya naam. It was my best call this season", "Major thanks for your help 🙇 Bohot madad kiya interviews me"] },
  { tag: "GIM · Spot offer", when: "January 2026", messages: ["Got the spot offer from GIM", "Thank you so so much for all the help"] },
  { tag: "4 of 5 calls converted", messages: ["Bro convert 4/5 calls thank you for your guidance"] },
  { tag: "SIBM · Converted", messages: ["Yes SIBM converted 👍", "Thank you so much for your help 🫡🫡❤️"] },
  { tag: "Spot offer", when: "January 2026", messages: ["Mil gaya spot offer ❤️", "Thanks again for your help ❤️"] },
  { tag: "Interview prep", when: "February 2026", messages: ["Thanks for the guidance you provided throughout this preparation process"] },
];

/** One-line good news. */
export const WINS: Review[] = [
  { tag: "XLRI", when: "April 2026", messages: ["Made it to xlri"] },
  { tag: "SIBM Pune", when: "February 2026", messages: ["Saw SIBM results. Merit list. Converted."] },
  { tag: "SIBM Bengaluru", when: "March 2026", messages: ["I converted sibm bengaluru"] },
  { tag: "NMIMS Mumbai", messages: ["Selected in NMIMS M"] },
];

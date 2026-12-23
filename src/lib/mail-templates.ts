import { BUSINESS } from "@/lib/business";
import { CAT_ON } from "@/lib/cat";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import type { SenderKey } from "@/lib/mailbox";

/**
 * Ready-to-send emails for the Mailbox composer. The message uses the composer's formatting (see plainFromMarkup) and these merge fields,
 * which are filled in for each person when it is sent: {{first_name}}, {{name}}, {{exam}} and {{exam_link}}.
 * Prices and the launch-price seats left are written in from the Products page when the composer opens, so the numbers are always current.
 */
export interface MailTemplate {
  id: string;
  name: string;
  /** One line shown under the template name. */
  blurb: string;
  /** Who it is written for: typed addresses of people outside the site, or everyone in a group on the site. */
  audience: "SPECIFIC" | "ALL_STUDENTS" | "STUDENTS_NO_PURCHASE" | "STUDENTS_NOT_STARTED" | "STUDENTS_FREE_DONE" | "ALL_MENTORS";
  from: SenderKey;
  subject: string;
  body: string;
}

/** What the buyer pays now, what it was, and how many launch-price seats are left (null when there is no such offer running). `paise` is what they pay now. */
export interface PriceNote { now: string; was: string | null; seatsLeft: number | null; paise?: number }

export function priceNote(p: CatalogProduct | null): PriceNote | null {
  if (!p) return null;
  const v = priceView(p);
  return { now: formatPaise(v.payablePaise), was: v.strikePaise !== null ? formatPaise(v.strikePaise) : null, seatsLeft: p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : null, paise: v.payablePaise };
}

export interface TemplatePrices {
  test: PriceNote | null; five: PriceNote | null; ten: PriceNote | null; upgrade: PriceNote | null;
  cat?: PriceNote | null; xat?: PriceNote | null; triple?: PriceNote | null; snapCat?: PriceNote | null; snapXat?: PriceNote | null; catXat?: PriceNote | null;
  /** The 30-minute guidance call and the 45-minute strategy call. */
  call?: PriceNote | null; strategy?: PriceNote | null;
}

const SITE = `https://${BUSINESS.domain}`;
const PACKS = `${SITE}/packages`;
const MOCKS = `${SITE}/mocks`;
const CAT_PAGE = `${SITE}/cat-mocks`;
const GUIDANCE = `${SITE}/guidance`;
const MENTOR = `${SITE}/become-a-mentor`;
const PORTAL = `${SITE}/student`;
const FREE = "{{exam_link}}";

const seatWord = (n: number) => `${n} launch-price seat${n === 1 ? "" : "s"}`;
const priceLine = (name: string, n: PriceNote | null | undefined) => (n ? `**${name}** ${n.now}${n.was ? ` (was ${n.was})` : ""}${n.seatsLeft ? ` · only ${seatWord(n.seatsLeft)} left` : ""}` : null);
const box = (lines: (string | null)[]) => lines.filter((x): x is string => x !== null).map((l) => `> ${l}`).join("\n");

/** The fewest launch-price seats left across these packs (the one that will run out first), or null when none is running. */
function fewest(notes: (PriceNote | null | undefined)[]): number | null {
  const left = notes.map((n) => n?.seatsLeft ?? null).filter((x): x is number => x !== null);
  return left.length ? Math.min(...left) : null;
}

/** What buying `parts` separately costs more than the `bundle`, as "₹X", or null when it is not a saving we can state. */
function saving(parts: (PriceNote | null | undefined)[], bundle: PriceNote | null | undefined): string | null {
  if (!bundle?.paise || parts.some((x) => !x?.paise)) return null;
  const apart = parts.reduce((s, x) => s + (x?.paise ?? 0), 0);
  return apart > bundle.paise ? formatPaise(apart - bundle.paise) : null;
}

export function buildMailTemplates(p: TemplatePrices): MailTemplate[] {
  const five = p.five?.now ?? "₹199";
  const ten = p.ten?.now ?? "₹349";
  const upgrade = p.upgrade?.now ?? "₹199";
  const call = p.call?.now ?? "₹199";
  // CAT is closed for the season (CAT_ON in lib/cat.ts): its packs and bundles drop out of every email, even if a price was passed in.
  const cat = CAT_ON ? p.cat : null, triple = CAT_ON ? p.triple : null, snapCat = CAT_ON ? p.snapCat : null, catXat = CAT_ON ? p.catXat : null;
  const left = fewest([p.five, p.ten, cat, p.xat, triple, snapCat, p.snapXat, catXat]);
  const seatsOpen = left !== null;
  const lastLine = left !== null ? `**${left === 1 ? "Only 1 seat is" : `Only ${left} seats are`} left on the fastest-selling pack.** When the seats are gone, the price goes back up.` : "";

  const everyPack = box([priceLine("SNAP, 5 mocks", p.five), priceLine("SNAP, 10 mocks", p.ten), priceLine("CAT, 15 mocks", cat), priceLine("XAT, 15 mocks", p.xat), priceLine("SNAP + CAT, 25 mocks", snapCat), priceLine("SNAP + XAT, 25 mocks", p.snapXat), priceLine("CAT + XAT, 30 mocks", catXat), priceLine("All three exams, 40 mocks", triple)]);
  const whatYouGet = `- Your score, accuracy and attempt rate
- Section-wise and topic-wise results
- What went wrong on each question: careless, concept gap, time lost, or never reached
- A worked solution for every question`;
  const tripleSave = saving([p.ten, cat, p.xat], triple);
  const snapXatSave = saving([p.ten, p.xat], p.snapXat);

  const all: MailTemplate[] = [
    /* ───────── Get them started on the free mock ───────── */
    {
      id: "free-mock-invite",
      name: "Get started: invite to the free mock",
      blurb: "For new leads. Names their exam and links to the free-mock page, so they pick it and sign up in under a minute.",
      audience: "SPECIFIC",
      from: "admin",
      subject: "{{first_name}}, take a full {{exam}} mock free",
      body: `# Take a full {{exam}} mock. Free.

Hi {{first_name}},

Most students find out where they stand on exam day. You can find out now.

Take one full-length {{exam}} mock on the real exam screen, free. When you submit, you get:

${whatYouGet}

[button: Start my free mock | ${FREE}]

> You only need a free account. No card, no payment, and it takes under a minute.

If you want more practice after that, packs start at ${five}.

Good luck with your preparation,`,
    },
    {
      id: "free-mock-reminder",
      name: "Nudge: signed up, free mock not started",
      blurb: "Goes to students who signed up but never opened a mock (and have not bought). Short, friendly, one button.",
      audience: "STUDENTS_NOT_STARTED",
      from: "support",
      subject: "Your free {{exam}} mock is still waiting, {{first_name}}",
      body: `# Your free mock is still waiting

Hi {{first_name}},

You made your account but haven't sat your free {{exam}} mock yet. It is a full paper, so pick a time when you can sit it in one go on a laptop or desktop.

[button: Start my free mock | ${FREE}]

The score is only half of it. The other half is the analysis: **what went wrong on every question**, and a worked solution for each one.

Stuck on something, or not sure which exam to start with? Just reply to this email and we will help.`,
    },
    {
      id: "free-mock-done",
      name: "After the free mock: turn the analysis into practice",
      blurb: "Goes to students who finished a free mock and have not bought. Urgency comes from your real launch-price seats.",
      audience: "STUDENTS_FREE_DONE",
      from: "samrudh",
      subject: "{{first_name}}, you have seen the analysis. Now fix it.",
      body: `# You have seen where the marks went

Hi {{first_name}},

You finished your free {{exam}} mock, which is more than most people do. The score matters less than the pattern in your mistakes, and the pattern only improves with the next full paper.

A pack gives you more full mocks on the same real screen, each with the same analysis and worked solutions, so you can fix one thing at a time.

${box([priceLine("SNAP, 10 mocks", p.ten), priceLine("CAT, 15 mocks", cat), priceLine("XAT, 15 mocks", p.xat)])}

${seatsOpen ? `${lastLine}\n\n` : ""}[button: Choose my pack | ${PACKS}]

Not sure which one? Reply with your exam and what you scored, and I will tell you which pack makes sense.

Keep going,`,
    },

    /* ───────── Urgency: the exams are close ───────── */
    {
      id: "early-bird",
      name: "Urgent: SNAP and XAT are close, mocks at launch prices",
      blurb: "Real urgency from the exam dates and your own numbers. Every pack, its price and any launch-price seats left are filled in live from your Products page. Edit the dates if they change.",
      audience: "SPECIFIC",
      from: "admin",
      subject: seatsOpen ? "{{first_name}}, SNAP is 13 December. Launch prices end when the seats do" : "{{first_name}}, SNAP starts 13 December. XAT is 3 January.",
      body: seatsOpen
        ? `# SNAP is 13 December. XAT is 3 January.

Hi {{first_name}},

SNAP 2026 starts on 13 December and XAT 2027 is on 3 January. What decides your score now is how many full papers you sit, and how well you study what went wrong in each.

The launch price is on for the first buyers of each pack. When the seats are gone, the price goes back up.

${everyPack}

${lastLine}

Every pack is full-length mocks on the real exam screen, each with a complete analysis and a worked solution for every question.

[button: Get my mocks | ${PACKS}]

Not sure which pack? Reply with your exam and I will tell you which one fits.

Good luck with your preparation,`
        : `# SNAP is 13 December. XAT is 3 January.

Hi {{first_name}},

With the exams this close, the best use of your time is full papers on the real exam screen, each followed by a careful look at what went wrong. Every mock here comes with a complete analysis and a worked solution for every question.

${everyPack}

[button: See the packs | ${PACKS}]

Good luck with your preparation,`,
    },
    {
      id: "xat-before",
      name: "Urgent: full XAT mocks before 3 January",
      blurb: "For XAT aspirants in the last stretch. Sells the XAT pack, or the SNAP + XAT bundle for anyone sitting both.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "{{first_name}}: sit full XAT mocks before 3 January",
      body: `# Full XAT mocks, before the real thing

Hi {{first_name}},

XAT is on 3 January. In the last stretch, the best use of your time is a full paper under exam conditions, then a careful look at what went wrong.

Our XAT mocks follow the real shape: **95 questions in 3 hours, with Decision Making**. Part 1 runs on one 170-minute clock where you can move between sections, then General Knowledge.

${box([priceLine("XAT, 15 mocks", p.xat), priceLine("SNAP + XAT, 25 mocks", p.snapXat)])}

${snapXatSave ? `Taking SNAP and XAT together **saves you ${snapXatSave}** compared with buying them one by one.\n\n` : ""}${seatsOpen ? `${lastLine}\n\n` : ""}[button: Get my XAT mocks | ${SITE}/xat-mocks]

You can also try one first: the XAT test mock is free with an account.

Good luck, you are closer than you think,`,
    },
    {
      id: "cat-before",
      name: "Urgent: one more full CAT mock before the exam",
      blurb: "For CAT aspirants in the last stretch. Sell one more exam-condition mock, at the launch price while seats last.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "{{first_name}}: sit one more full CAT mock before the real thing",
      body: `# One more full CAT mock before the real thing

Hi {{first_name}},

In the last stretch, the best use of your time is a full paper under exam conditions, then a careful look at what went wrong.

Our CAT mocks follow the real shape: **68 questions, 120 minutes, three timed sections of 40 minutes**. Finish a section early and you can submit it and move on; a closed section never reopens, just like the real thing.

${box([priceLine("CAT, 15 mocks", cat), priceLine("SNAP + CAT, 25 mocks", snapCat), priceLine("All three exams, 40 mocks", triple)])}

${seatsOpen ? `**Buy before CAT to get the launch price.** ${lastLine}\n\n` : ""}[button: Get my CAT mocks | ${CAT_PAGE}]

You can also try one first: the CAT test mock is free with an account.

Good luck, you are closer than you think,`,
    },
    {
      id: "after-cat",
      name: "After CAT: SNAP and XAT are next",
      blurb: "For CAT students once their exam is done. Moves them straight on to SNAP and XAT, with the bundle saving worked out for you.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "{{first_name}}, CAT is one shot. SNAP and XAT are next.",
      body: `# CAT is one shot. SNAP and XAT are next.

Hi {{first_name}},

Whatever CAT gave you, there are more doors. SNAP and XAT are close behind, and a strong run of mocks is what moves those scores.

${box([priceLine("SNAP + XAT, 25 mocks", p.snapXat), priceLine("XAT, 15 mocks", p.xat), priceLine("SNAP, 10 mocks", p.ten)])}

${snapXatSave ? `Taking SNAP and XAT together **saves you ${snapXatSave}** compared with buying them one by one.\n\n` : ""}${seatsOpen ? `${lastLine}\n\n` : ""}[button: See the SNAP and XAT packs | ${PACKS}]

Want to try first? Each exam has a **free test mock**: a full paper with the complete analysis.

[button: Take a free mock | ${SITE}/start]

Good luck,`,
    },
    {
      id: "bundle",
      name: "Upsell: more than one exam together",
      blurb: "For people sitting more than one exam. The saving versus buying separately is worked out live from your prices.",
      audience: "SPECIFIC",
      from: "admin",
      subject: "{{first_name}}, appearing for more than one exam?",
      body: `# Sitting more than one exam? Do not pay twice.

Hi {{first_name}},

Most students apply to ${CAT_ON ? "SNAP, CAT and XAT" : "both SNAP and XAT"}. Buy the mocks together and you pay less than buying them one by one.

${box([priceLine("All three exams, 40 mocks", triple), priceLine("SNAP + CAT, 25 mocks", snapCat), priceLine("SNAP + XAT, 25 mocks", p.snapXat), priceLine("CAT + XAT, 30 mocks", catXat)])}

${tripleSave ? `All three together **saves you ${tripleSave}** against buying SNAP, CAT and XAT separately.\n\n` : snapXatSave ? `Taking SNAP and XAT together **saves you ${snapXatSave}** against buying them separately.\n\n` : ""}${seatsOpen ? `${lastLine}\n\n` : ""}[button: See the bundles | ${PACKS}]

Every mock has the same real exam screen, full analysis and worked solutions.

Good luck with your preparation,`,
    },
    {
      id: "cart-nudge",
      name: "Nudge: asked about a pack but did not buy",
      blurb: "For someone who wrote in or looked at a pack and went quiet. Friendly, with the price and seats left.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "Still thinking it over, {{first_name}}?",
      body: `# Still thinking it over?

Hi {{first_name}},

No pressure. If it helps, here is the short version: full-length mocks on the real exam screen, and for every one you get your score, what went wrong on each question and a worked solution.

${box([priceLine("SNAP, 10 mocks", p.ten), priceLine("CAT, 15 mocks", cat), priceLine("XAT, 15 mocks", p.xat), priceLine("All three exams, 40 mocks", triple)])}

${seatsOpen ? `${lastLine}\n\n` : ""}[button: Pick up where I left off | ${PACKS}]

If a question is holding you back, price, which exam, which pack, just reply and I will answer it myself.`,
    },

    /* ───────── Other things you sell ───────── */
    {
      id: "guidance-call",
      name: "Offer: a 1:1 guidance call",
      blurb: "For people who want to talk first. The price is filled in from the guidance product.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "{{first_name}}, want a straight answer on your plan?",
      body: `# Talk to someone who converted

Hi {{first_name}},

Mocks tell you where you stand. A call tells you what to do about it.

In a **30-minute one-to-one call** you can sort out your exam choice, your preparation plan and your next steps with someone who has been through it. It is ${call}.

${p.strategy ? `Want to go deeper? The **45-minute strategy call** (${p.strategy.now}) gives you a detailed plan.\n\n` : ""}[button: Book a call | ${GUIDANCE}]

Or start with a free mock and bring the analysis to the call:

[button: Take a free mock | ${FREE}]

Good luck,`,
    },
    {
      id: "interview-packs",
      name: "Offer: interview packs (GIM, SPJIMR, GLIM, XLRI, XIM, IMT, TAPMI)",
      blurb: "For anyone with, or expecting, an interview call. Points to the college packs and the big packs. Prices are on the page and always current.",
      audience: "SPECIFIC",
      from: "support",
      subject: "{{first_name}}: interview prep for the call you are aiming for",
      body: `# Rehearse the round you were called to

Hi {{first_name}},

If an interview call is coming, the best use of your time is practising that college's round, with someone who has been through it and writes down what to fix.

We now have packs built around **GIM's Achievers Round, SPJIMR, GLIM, XLRI, XIM, IMT Ghaziabad and TAPMI**, and big packs with **four, six or more mock interviews, group discussions included**. Every pack comes with personal mentorship on WhatsApp and chat until your last interview.

Launch prices are on the page and run out when the seats do.

[button: See the packs | ${PACKS}]

Not sure which one fits? The page has a two-question finder, or you can book a 30-minute guidance call and we will tell you.

Good luck,`,
    },
    {
      id: "feedback-ask",
      name: "Ask: how was your mock?",
      blurb: "For anyone who sat a mock. One reply-friendly question; the answers show you what to improve and what to promote.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "Quick question about your mock, {{first_name}}",
      body: `Hi {{first_name}},

Thanks for sitting a mock with The Converts Club. I read every reply to this email myself, so I would love your honest answer to two questions:

- What was the most useful part of the analysis?
- What was missing, or what confused you?

Just hit reply. A line or two is plenty.

Thank you,`,
    },

    /* ───────── The ones you already had, on today's pricing ───────── */
    {
      id: "snap-launch",
      name: "SNAP mocks: introduce the product",
      blurb: "For people who haven't bought yet. Explains what makes the mocks different and starts them on the free test mock.",
      audience: "SPECIFIC",
      from: "admin",
      subject: "Take SNAP 2026 on the real exam screen, then see what went wrong",
      body: `# Your SNAP 2026 mock, on the real exam screen

Hi {{first_name}},

Most mocks tell you your score. Ours tell you **why** you got it.

Every Converts Club mock is a full-length SNAP paper: 60 questions, 60 minutes, three sections and negative marking, on a screen that looks and behaves like the real exam. The question palette, mark-for-review and the server clock are all there.

The moment you submit, you get:

${whatYouGet}
- A detailed PDF analysis with your name on it

[button: Take the free SNAP test mock | ${MOCKS}]

> Start with one, free. The test mock is one full paper with the complete analysis, so you can judge the quality before you commit to anything more. You only need a free account.

## Want more practice?

- **5 mocks** for ${five}
- **10 mocks** for ${ten}: the best price for the full run up to the exam
${p.snapXat ? `- Sitting XAT too? The SNAP + XAT bundle costs less than buying them one by one.\n` : ""}
Built by people who converted.

Good luck with your preparation,`,
    },
    {
      id: "mentor-invite",
      name: "Invite converts to become mentors",
      blurb: "For people who recently converted a call. Sends them to the Become a mentor application.",
      audience: "SPECIFIC",
      from: "samrudh",
      subject: "You converted. Help the next batch do the same.",
      body: `# You converted. Help the next batch do the same.

Hi {{first_name}},

Congratulations on your conversion. Someone a year behind you is about to freeze in the same interview room, and you know exactly how to help them.

The Converts Club is looking for mentors who recently converted calls to take mock interviews and give honest, specific feedback.

- **Paid per session.** Rates are fixed and visible in your portal. Pay accrues the moment you submit feedback, not when the student pays.
- **Your hours.** Publish the hours you are free. Nothing is assigned outside them, and you can pause any time.
- **No minimum commitment.** Most mentors take four to eight sessions a week through February.
- **Referral bonus.** Every 10 students who join with your code earn you 5% of the fees they paid, on top of your per-session pay.

[button: Apply to mentor | ${MENTOR}]

Have a question first? Just reply to this email and I will answer it myself.

Congratulations again, and thank you for considering it,`,
    },
    {
      id: "pack-followup",
      name: "Follow-up to students: more mocks at today's prices",
      blurb: "For students already on the site. Points free-test-mock students to a pack and SNAP-pack holders to the add-ons.",
      audience: "ALL_STUDENTS",
      from: "support",
      subject: "Your next mocks, at a better price",
      body: `# Keep the momentum going

Hi {{first_name}},

Thank you for practising with The Converts Club. The way to get the most out of a mock is to study the analysis, fix what went wrong, and then sit the next one.

**Took a free test mock?** A pack costs far less per mock, and every mock comes with the same full analysis and worked solutions:

${box([priceLine("SNAP, 10 mocks", p.ten), priceLine("CAT, 15 mocks", cat), priceLine("XAT, 15 mocks", p.xat)])}

**Already have a pack?** You can add the other exams at a returning-student price, and the SNAP 5-pack grows to 10 for ${upgrade}. They are in your dashboard.

[button: Open my dashboard | ${PORTAL}]

Questions about a mock or your analysis? Reply to this email and our team will help.

Keep going,`,
    },
  ];
  // The CAT-only template waits until CAT is back (CAT_ON in lib/cat.ts).
  return all.filter((t) => CAT_ON || t.id !== "cat-before");
}

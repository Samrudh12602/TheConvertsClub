import { CAT_ON, EXAMS_LABEL, SNAP_ON } from "@/lib/cat";

/** Copy for the front page. Numbers that change (prices, how many mocks are live) come from the database. */
export function homeFaqs(interviewLive: boolean) {
  return [
    { q: "Which exam should I take mocks for?", a: `Whichever you are sitting. ${CAT_ON ? "CAT mocks follow the real CAT: 68 questions in three timed sections of 40 minutes, with MCQs and type-in answers. " : ""}${SNAP_ON ? "SNAP mocks follow SNAP: 60 questions in 60 minutes. " : ""}XAT mocks follow XAT: 95 questions in 3 hours, with Decision Making.` },
    { q: "What is different about these mocks?", a: "The screen, the clock and the marking are the real thing, so the practice carries over. And a score is only the start: every mock ends with an analysis of where your marks went (careless mistakes, concept gaps, time lost, questions never reached), a worked solution for every question and a PDF to revise from." },
    { q: "What happens on a guidance call?", a: "It is a one-to-one Zoom call with someone from our team who has been through the admissions process. The 30-minute guidance call covers where you stand, which exams to aim for and what to do next. The 45-minute strategy call goes deeper: your attempt plan and your shortlist. After you pay you pick two time windows and we send you the Zoom link." },
    { q: "Does the XAT mock really follow the XAT?", a: "It follows the recent XAT format: 95 questions in 3 hours, every question with five options. Part 1 (170 minutes) has Verbal & Logical Reasoning, Decision Making and Quant & DI, which you can switch between freely; Part 2 is 10 minutes of General Knowledge. Marking is +1 and −0.25 in Part 1, with the first 8 blanks free and −0.10 for each further one. In a mock, General Knowledge is optional: you do not have to sit all three hours." },
    interviewLive
      ? { q: "Is interview preparation available?", a: "Yes. Mock PIs, Panel PIs, group discussions, WAT and SOP reviews, and packs built around the GIM Achievers Round, GLIM and SPJIMR interviews, all with written feedback. See the Interview prep page for the packs and prices." }
      : { q: "Is interview preparation available?", a: "Not yet. It is coming soon. The mocks and the one-to-one guidance calls are open now." },
    { q: "Can I try before I pay?", a: `Yes. ${EXAMS_LABEL} ${SNAP_ON || CAT_ON ? "each have" : "has"} one free test mock: a full-length paper with the complete analysis and solutions. You only need a free account, no card. A free test mock is a first taste, so it does not change what the packs cost. If you would rather talk first, a 30-minute guidance call is ₹199.` },
    { q: "Are the questions original, and are you affiliated with the exam bodies?", a: "Every paper is written by The Converts Club in the exam's pattern. They are practice papers, not leaked or copied ones, and not a prediction of the real exam. We are an independent practice provider and are not affiliated with the IIMs, Xavier or any institute." },
    { q: "Can I get a refund?", a: "If you have not started any mock, you can ask for a refund within 48 hours of buying. For a guidance call, ask before it has taken place. See the refund policy for the details." },
  ];
}

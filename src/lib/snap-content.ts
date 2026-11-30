/** Public copy for the SNAP mocks. The numbers that can change (price, how many mocks are live) come from the database, not from here. */
export const SNAP_FAQS = [
  { q: "Is the exam screen really like the SNAP computer-based test?", a: "Yes. Same layout: section tabs along the top, a question palette on the right with the usual symbols (answered, not answered, marked for review, not visited), Save & Next, Mark for Review, Clear Response, a countdown clock and a calculator. Each paper is 60 questions in 60 minutes with +1 for a right answer and −0.25 for a wrong one." },
  { q: "What do I get after the mock?", a: "Straight away: your score, accuracy, section-wise and topic-wise results, a breakdown of what went wrong (careless, concept gap, time lost, never reached), time spent on every question, and the worked solution for all 60 questions. You also get the same analysis as a detailed PDF." },
  { q: "Is there a free mock?", a: "Yes. The SNAP test mock is free: one full-length mock with the complete analysis and solutions, exactly what the paid mocks give you. You need a free account to take it, and there is one per student. XAT has a free test mock too. A test mock is a first taste, so it doesn't change what the packs cost." },
  { q: "Can I retake a mock?", a: "Each mock can be taken once, in one sitting, like the real exam. Your solutions and analysis stay in your account to revisit." },
  { q: "Will I get a percentile or rank?", a: "Only when enough students have taken that mock for it to mean something. Until then you see your score and where you lost marks, not a made-up percentile." },
  { q: "Are the questions original?", a: "Yes. Every paper is written by The Converts Club in the SNAP pattern. They're practice papers, not leaked or copied papers, and not a prediction of the real exam." },
  { q: "When are the mocks released?", a: "Mocks open one after another, and the list on this page shows what's live and what opens next. A pack's credits can be used on any live mock." },
  { q: "Can I use my phone?", a: "A laptop or desktop is best, since the real exam is on a computer. It works on a tablet too. Don't switch tabs during a mock: it's counted and shown in your analysis." },
  { q: "Can I get a refund?", a: "If you haven't started any mock, you can ask for a refund within 48 hours of buying. Once a mock is started its credit is used." },
  { q: "When is SNAP 2026?", a: "SNAP is usually held on three dates in December. The official dates are announced at snaptest.org, so check there. The Converts Club is not affiliated with Symbiosis." },
];

export const SNAP_STEPS = [
  { title: "Pick a mock", body: "Start with the free test mock, then take a pack of 5 or 10." },
  { title: "Sit it on the real screen", body: "60 questions, 60 minutes, sections, palette, review flags, negative marking and a server clock." },
  { title: "See what went wrong", body: "Marks, accuracy, section and topic results, careless vs concept mistakes, and time per question, the moment you submit." },
  { title: "Fix it with solutions and the PDF", body: "A worked solution for every question and a detailed PDF to revise from." },
];

/** The four sections of every SNAP mock, in order, as built in the papers (10 + 20 + 20 + 10 = 60 questions). */
export const SNAP_SECTIONS = [
  { name: "General English", n: 10, short: "English" },
  { name: "Analytical & Logical Reasoning", n: 20, short: "Reasoning" },
  { name: "Quantitative Ability, Data Interpretation & Data Sufficiency", n: 20, short: "Quant, DI & DS" },
  { name: "Ethics, Morality & Values", n: 10, short: "Ethics" },
] as const;

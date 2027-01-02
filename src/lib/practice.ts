/** Questions and self-checks for the free practice room. Edit a list here and redeploy. */
export const PRACTICE_SETS = [
  { id: "you", label: "About you", questions: [
    "Walk me through your profile, leaving out anything already on your form.",
    "What would a close friend say is the hardest thing about working with you?",
    "Tell me about a time you changed your mind on something that mattered.",
    "Which decision of your last three years would you take differently?",
    "What have you built or organised that would not have happened without you?",
    "You have one minute. Why should this seat go to you and not the next person?",
  ] },
  { id: "why", label: "Why MBA", questions: [
    "Why an MBA now, and not two years later?",
    "What is the role you want after this course, and what does that person do on a Tuesday?",
    "What can this programme give you that an online course cannot?",
    "Why this institute over the others you have calls from?",
    "If you do not convert any call this season, what will you do on Monday?",
    "Your goal and your background do not match. Convince me they connect.",
  ] },
  { id: "acads", label: "Academics", questions: [
    "Explain one subject from your degree to someone who has never studied it.",
    "Your marks dipped in one year. What happened, and what did you do about it?",
    "Which idea from your degree do you still use, and where?",
    "Why did you choose your graduation stream, and would you choose it again?",
    "Teach me one formula or framework you know well, with a real example.",
    "What was your final-year project, and what did you personally do in it?",
  ] },
  { id: "work", label: "Work or internship", questions: [
    "Describe your company's business model in under a minute.",
    "Tell me about a deadline you missed or nearly missed.",
    "What did you change at work that stayed changed after you?",
    "Describe a disagreement with a manager and how it ended.",
    "How does your work make or save money for your employer?",
    "If you have no work experience, what have you done that shows you can handle it?",
  ] },
  { id: "stress", label: "Stress and curveballs", questions: [
    "I do not think you have said anything original so far. Respond.",
    "Your profile looks average for this batch. What are we missing?",
    "Estimate how many cups of tea are sold near a busy railway station in a day.",
    "Name something you are bad at that this programme will not fix.",
    "You just contradicted yourself. Which of the two statements do you stand by?",
    "Sell me the pen you are not holding.",
  ] },
  { id: "world", label: "Current affairs", questions: [
    "Pick a story from this week's business news. Why does it matter, and who loses?",
    "Name one government policy you disagree with, and what you would do instead.",
    "Which company has surprised you recently, and why?",
    "How has AI changed the field you come from, and what has it not changed?",
    "Should a profitable company ever lay people off? Take a side.",
    "Explain inflation to a shopkeeper, then tell me what they should do about it.",
  ] },
] as const;

export const SELF_CHECKS = [
  "I answered the question that was asked, in the first two sentences",
  "I gave one real example with a number or a name in it",
  "I stopped within two minutes",
  "I could defend every claim if asked a follow-up",
  "I looked at the camera and did not sound memorised",
] as const;

export const THINK_SECONDS = 30;
export const ANSWER_SECONDS = 120;

import { analyse, type QInfo, type RInfo } from "@/lib/mock-analysis";
import type { ResultView } from "@/server/mocks";

/**
 * A made-up SNAP-shaped attempt for demos and design previews: invented questions, a student who is strong in one section and shaky in another,
 * some careless slips and a few blanks. It runs through the real `analyse`, so every number on the page is computed, not typed in.
 * Nothing here comes from a real student or a real paper.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const SECTIONS: { name: string; topics: string[]; count: number; skill: number; pace: number }[] = [
  { name: "General English", topics: ["Vocabulary in context", "Grammar and usage", "Para jumbles", "Reading comprehension"], count: 15, skill: 0.64, pace: 0.9 },
  { name: "Analytical & Logical Reasoning", topics: ["Arrangements and puzzles", "Syllogisms", "Coding, series and patterns", "Verbal logic"], count: 15, skill: 0.78, pace: 1.1 },
  { name: "Quantitative Ability, Data Interpretation & Data Sufficiency", topics: ["Number system", "Percentages and ratios", "Geometry and trigonometry", "Data interpretation", "Data sufficiency"], count: 15, skill: 0.6, pace: 1.35 },
  { name: "Ethics, Morality & Values", topics: ["Case judgement", "Principles and values"], count: 15, skill: 0.86, pace: 0.55 },
];

export function sampleResult(seed = 7): ResultView {
  const rand = rng(seed);
  const durationMin = 60, pace = (durationMin * 60) / 60;
  const qs: QInfo[] = [], rs: RInfo[] = [];
  let n = 0;
  for (const sec of SECTIONS) {
    for (let i = 0; i < sec.count; i++) {
      n++;
      const topic = sec.topics[i % sec.topics.length];
      const id = `sample-${n}`;
      const correct = Math.floor(rand() * 4);
      qs.push({ id, number: n, sectionName: sec.name, topic, correct, marks: 1, negative: 0.25 });
      const reached = !(sec.skill < 0.6 && sec.pace > 1.2 && i > 10 && rand() < 0.65); // ran short of time at the end of the hardest section
      const skip = !reached || rand() < (1 - sec.skill) * 0.35;
      const knows = rand() < sec.skill;
      const quick = rand() < 0.22;
      const timeSec = reached ? Math.round(pace * sec.pace * (quick ? 0.25 + rand() * 0.2 : 0.55 + rand() * 1.1)) : 0;
      const choice = skip ? null : knows ? correct : (correct + 1 + Math.floor(rand() * 3)) % 4;
      rs.push({ questionId: id, choice, marked: false, visited: reached, timeSec, changes: !skip && !knows && rand() < 0.2 ? 2 : 0 });
    }
  }
  const analysis = analyse(qs, rs, durationMin * 60);
  return {
    attemptId: "sample", mock: { slug: "sample-snap-mock", title: "SNAP 2026 Sample Mock", exam: "SNAP", isTest: true, durationMin, sectionMin: null, lastPartMin: null },
    submittedAt: new Date("2026-12-01T10:30:00+05:30"), tabSwitches: 0, analysis,
    questions: qs.map((q) => ({
      id: q.id, number: q.number, sectionName: q.sectionName, topic: q.topic, stem: `Sample question ${q.number}. This is placeholder text: the real page shows the actual question here.`, context: null,
      options: ["Sample option A", "Sample option B", "Sample option C", "Sample option D"], correct: q.correct, kind: "MCQ" as const, correctText: null,
      explanation: "This is a placeholder worked solution. On the real page this is the step-by-step method for the question.", cohortCorrectPct: 40 + ((q.number * 7) % 45), cohortN: 120,
    })),
    cohort: { attempts: 120, avgScore: 31.4, percentile: 68 },
  };
}

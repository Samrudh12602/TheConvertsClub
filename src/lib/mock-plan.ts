import type { Analysis, MissKind } from "@/lib/mock-analysis";
import { topicLabel } from "@/lib/mock-topics";

/**
 * Topic strengths and a game plan, worked out only from this paper. Everything is rule-based and explained in plain words;
 * nothing here is a prediction of the real exam, and the page says so.
 */
const r2 = (n: number) => Math.round(n * 100) / 100;

export type TopicKind = "strong" | "steady" | "careless" | "gap" | "avoided";

export interface TopicStat {
  key: string; name: string; label: string; section: string;
  total: number; correct: number; wrong: number; skipped: number;
  /** Marks a better paper would have kept on this topic: wrong answers (marks not earned plus negative marking) and blanks. */
  stake: number;
  avgSec: number; pctCorrect: number; kind: TopicKind; wrongNumbers: number[]; blankNumbers: number[];
}

const CARELESS: MissKind[] = ["rushed", "second-guess"];

export function topicStats(a: Analysis): TopicStat[] {
  const apart = new Set(a.separate.map((p) => p.name));
  const map = new Map<string, TopicStat & { times: number }>();
  for (const x of a.results) {
    if (apart.has(x.sectionName)) continue;
    const name = x.topic ?? x.sectionName;
    const key = `${x.sectionName}|${name}`;
    const t = map.get(key) ?? { key, name, label: topicLabel(x.sectionName, x.topic) ?? name, section: x.sectionName, total: 0, correct: 0, wrong: 0, skipped: 0, stake: 0, avgSec: 0, pctCorrect: 0, kind: "steady" as TopicKind, wrongNumbers: [], blankNumbers: [], times: 0 };
    t.total++; t.times += x.timeSec;
    if (x.outcome === "correct") t.correct++;
    else if (x.outcome === "wrong") { t.wrong++; t.stake += x.marks + x.negative; t.wrongNumbers.push(x.number); }
    else { t.skipped++; t.stake += x.marks; t.blankNumbers.push(x.number); }
    map.set(key, t);
  }
  return [...map.values()].map(({ times, ...t }) => {
    const wrongs = a.results.filter((x) => (x.topic ?? x.sectionName) === t.name && x.sectionName === t.section && x.outcome === "wrong");
    const careless = wrongs.filter((x) => x.miss && CARELESS.includes(x.miss)).length;
    const kind: TopicKind =
      t.wrong === 0 && t.skipped === 0 ? "strong"
      : t.wrong > 0 ? (careless * 2 >= wrongs.length ? "careless" : "gap")
      : t.skipped * 2 >= t.total ? "avoided" : "steady";
    return { ...t, stake: r2(t.stake), avgSec: t.total ? Math.round(times / t.total) : 0, pctCorrect: t.total ? Math.round((t.correct / t.total) * 100) : 0, kind };
  });
}

/** One sentence of advice for a topic, in plain words. */
export function adviceFor(t: TopicStat): string {
  const list = (n: number[]) => (n.length > 4 ? `${n.slice(0, 4).join(", ")} and ${n.length - 4} more` : n.join(", "));
  switch (t.kind) {
    case "gap": return `Revise ${t.label}, then redo questions ${list(t.wrongNumbers)}. They were wrong at a normal pace or after a long time, which points to the method, not the reading.`;
    case "careless": return `You know ${t.label} well enough. Questions ${list(t.wrongNumbers)} were rushed or changed: read the stem and every option before you choose.`;
    case "avoided": return `${t.skipped} of ${t.total} ${t.label} questions were left blank (${list(t.blankNumbers)}). Attempt the easiest of them first next time.`;
    case "steady": return `Mostly fine. Look at the blanks (${list(t.blankNumbers)}) if you have time.`;
    default: return `All ${t.total} right. Keep it sharp with a quick revision before the exam.`;
  }
}

export const KIND_LABEL: Record<TopicKind, { label: string; hint: string }> = {
  strong: { label: "Strong", hint: "All right" },
  steady: { label: "Steady", hint: "No wrong answers, a few blanks" },
  careless: { label: "Careless", hint: "Wrong, but rushed or changed" },
  gap: { label: "Concept gap", hint: "Wrong at a normal pace or after a long time" },
  avoided: { label: "Avoided", hint: "Mostly left blank" },
};

export interface WhatIf {
  current: number; max: number;
  careless: { count: number; marks: number; numbers: number[] };
  blanks: { count: number; marks: number };
  projected: number;
}

/**
 * Where this paper could have landed with two changes: getting the careless wrong answers right, and attempting blanks in sections where you
 * were right more than half the time, at that section's own accuracy. An estimate from this one paper, not a promise.
 */
export function whatIf(a: Analysis): WhatIf {
  const apart = new Set(a.separate.map((p) => p.name));
  const main = a.results.filter((x) => !apart.has(x.sectionName));
  const care = main.filter((x) => x.outcome === "wrong" && x.miss && CARELESS.includes(x.miss));
  const careMarks = care.reduce((n, x) => n + x.marks + x.negative, 0);
  let blankMarks = 0, blankCount = 0;
  for (const s of a.bySection) {
    if (apart.has(s.name)) continue;
    const answered = s.b.correct + s.b.wrong;
    const acc = answered ? s.b.correct / answered : 0;
    if (acc <= 0.5) continue;
    for (const x of main.filter((q) => q.sectionName === s.name && q.outcome === "skipped")) { blankMarks += acc * x.marks - (1 - acc) * x.negative; blankCount++; }
  }
  const projected = Math.min(a.maxScore, a.score + careMarks + Math.max(0, blankMarks));
  return { current: a.score, max: a.maxScore, careless: { count: care.length, marks: r2(careMarks), numbers: care.map((x) => x.number) }, blanks: { count: blankCount, marks: r2(Math.max(0, blankMarks)) }, projected: r2(projected) };
}

/** Sections from the one to start with to the one to save for last: strongest share of marks first, quicker first on a tie. */
export function attemptOrder(a: Analysis): { name: string; pct: number; why: string }[] {
  const apart = new Set(a.separate.map((p) => p.name));
  return a.bySection.filter((s) => !apart.has(s.name)).map((s) => ({ name: s.name, pct: s.b.maxScore ? Math.round((s.b.score / s.b.maxScore) * 100) : 0, sec: s.b.total ? s.b.timeSec / s.b.total : 0 }))
    .sort((x, y) => y.pct - x.pct || x.sec - y.sec)
    .map((s, i, all) => ({ name: s.name, pct: s.pct, why: i === 0 ? "Start here: it is where you keep the most marks, so bank them while you are fresh." : i === all.length - 1 ? "Save for last, and set a time limit so it cannot eat the others." : "Next, once your strongest section is done." }));
}

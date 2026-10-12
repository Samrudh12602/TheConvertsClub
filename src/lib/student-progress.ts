import type { Analysis } from "@/lib/mock-analysis";

/** Turns a student's finished mock attempts into the numbers the admin looks at: scores, trend, strengths and weak spots. Pure, so it is easy to test. */

export interface FinishedAttempt { attemptId: string; title: string; isTest: boolean; at: string; analysis: Pick<Analysis, "score" | "maxScore" | "accuracy" | "attemptRate" | "timeUsedSec" | "bySection" | "byTopic" | "byArea"> }

export interface TrendPoint { attemptId: string; title: string; at: string; pct: number; score: number; max: number }
export interface NamedPct { name: string; pct: number; score: number; max: number; correct: number; total: number }

export interface ProgressSummary {
  finished: number;
  avgPct: number | null;
  bestPct: number | null;
  latestPct: number | null;
  /** The same figures as marks (score out of the paper's total), so the admin sees both the raw score and the percentage. */
  avgScore: number | null;
  avgMax: number | null;
  bestScore: number | null;
  bestMax: number | null;
  latestScore: number | null;
  latestMax: number | null;
  /** Change from the first finished mock to the latest, in percentage points (null with fewer than two). */
  improvement: number | null;
  avgAccuracy: number | null;
  trend: TrendPoint[];
  sections: NamedPct[];
  weakTopics: NamedPct[];
  strongTopics: NamedPct[];
}

const pctOf = (score: number, max: number) => (max > 0 ? Math.max(0, Math.round((score / max) * 100)) : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

type Bucket = { name: string; b: { score: number; maxScore: number; correct: number; total: number } };

function merge(lists: Bucket[][]): NamedPct[] {
  const acc = new Map<string, { score: number; max: number; correct: number; total: number }>();
  for (const l of lists) for (const x of l) {
    const a = acc.get(x.name) ?? { score: 0, max: 0, correct: 0, total: 0 };
    a.score += x.b.score; a.max += x.b.maxScore; a.correct += x.b.correct; a.total += x.b.total;
    acc.set(x.name, a);
  }
  return [...acc].map(([name, a]) => ({ name, pct: pctOf(a.score, a.max), score: round1(a.score), max: round1(a.max), correct: a.correct, total: a.total }));
}

export function summariseProgress(attempts: FinishedAttempt[]): ProgressSummary {
  const sorted = [...attempts].sort((a, b) => a.at.localeCompare(b.at));
  const trend = sorted.map((a) => ({ attemptId: a.attemptId, title: a.title, at: a.at, pct: pctOf(a.analysis.score, a.analysis.maxScore), score: round1(a.analysis.score), max: round1(a.analysis.maxScore) }));
  const pcts = trend.map((t) => t.pct);
  const topics = merge(sorted.map((a) => a.analysis.byTopic)).filter((t) => t.total >= 2);
  const best = trend.length ? trend.reduce((b, t) => (t.pct > b.pct ? t : b)) : null;
  const last = trend.length ? trend[trend.length - 1] : null;
  return {
    finished: sorted.length,
    avgPct: avg(pcts),
    bestPct: pcts.length ? Math.max(...pcts) : null,
    latestPct: pcts.length ? pcts[pcts.length - 1] : null,
    avgScore: trend.length ? round1(trend.reduce((n, t) => n + t.score, 0) / trend.length) : null,
    avgMax: trend.length ? round1(trend.reduce((n, t) => n + t.max, 0) / trend.length) : null,
    bestScore: best?.score ?? null, bestMax: best?.max ?? null,
    latestScore: last?.score ?? null, latestMax: last?.max ?? null,
    improvement: pcts.length >= 2 ? pcts[pcts.length - 1] - pcts[0] : null,
    avgAccuracy: avg(sorted.map((a) => a.analysis.accuracy)),
    trend,
    sections: merge(sorted.map((a) => a.analysis.bySection)),
    weakTopics: [...topics].sort((a, b) => a.pct - b.pct || b.total - a.total).filter((t) => t.pct < 60).slice(0, 6),
    strongTopics: [...topics].sort((a, b) => b.pct - a.pct || b.total - a.total).filter((t) => t.pct >= 70).slice(0, 6),
  };
}

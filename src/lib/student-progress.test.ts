import { describe, expect, it } from "vitest";
import { summariseProgress, type FinishedAttempt } from "./student-progress";

const bucket = (name: string, score: number, maxScore: number, correct: number, total: number) => ({ name, b: { score, maxScore, correct, total, wrong: total - correct, skipped: 0, timeSec: 0 } });
const attempt = (id: string, at: string, score: number, topics: ReturnType<typeof bucket>[]): FinishedAttempt => ({
  attemptId: id, title: `Mock ${id}`, isTest: false, at,
  analysis: { score, maxScore: 60, accuracy: 70, attemptRate: 80, timeUsedSec: 3000, bySection: [bucket("English", score / 2, 30, 10, 20)], byTopic: topics, byArea: [] },
});

describe("summariseProgress", () => {
  it("is empty and honest with no attempts", () => {
    const s = summariseProgress([]);
    expect(s.finished).toBe(0);
    expect(s.avgPct).toBeNull();
    expect(s.improvement).toBeNull();
    expect(s.trend).toEqual([]);
  });
  it("orders the trend by time and works out average, best, latest and improvement", () => {
    const s = summariseProgress([attempt("2", "2026-10-12T00:00:00Z", 45, []), attempt("1", "2026-10-10T00:00:00Z", 30, [])]);
    expect(s.trend.map((t) => t.attemptId)).toEqual(["1", "2"]);
    expect(s.trend.map((t) => t.pct)).toEqual([50, 75]);
    expect(s.avgPct).toBe(63);
    expect(s.bestPct).toBe(75);
    expect(s.latestPct).toBe(75);
    expect(s.improvement).toBe(25);
    expect(s.trend.map((t) => [t.score, t.max])).toEqual([[30, 60], [45, 60]]);
    expect([s.avgScore, s.avgMax, s.bestScore, s.latestScore, s.latestMax]).toEqual([37.5, 60, 45, 45, 60]);
  });
  it("has no improvement figure from a single attempt", () => expect(summariseProgress([attempt("1", "2026-10-10T00:00:00Z", 30, [])]).improvement).toBeNull());
  it("a score below zero counts as zero percent, never negative", () => expect(summariseProgress([attempt("1", "2026-10-10T00:00:00Z", -4, [])]).trend[0].pct).toBe(0));
  it("merges topics across attempts and lists weakest and strongest, ignoring topics seen only once", () => {
    const s = summariseProgress([
      attempt("1", "2026-10-10T00:00:00Z", 30, [bucket("Para jumbles", 1, 4, 1, 4), bucket("Percentages", 4, 4, 4, 4), bucket("Rare", 0, 1, 0, 1)]),
      attempt("2", "2026-10-11T00:00:00Z", 40, [bucket("Para jumbles", 1, 4, 1, 4), bucket("Percentages", 4, 4, 4, 4)]),
    ]);
    expect(s.weakTopics.map((t) => t.name)).toEqual(["Para jumbles"]);
    expect(s.weakTopics[0]).toMatchObject({ pct: 25, correct: 2, total: 8 });
    expect(s.strongTopics.map((t) => t.name)).toEqual(["Percentages"]);
    expect([...s.weakTopics, ...s.strongTopics].some((t) => t.name === "Rare")).toBe(false);
  });
});

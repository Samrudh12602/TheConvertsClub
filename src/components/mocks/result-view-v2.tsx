import Link from "next/link";
import { AlertTriangle, Download, Eye } from "lucide-react";
import type { ResultView } from "@/server/mocks";
import { PortalPage } from "@/components/portal/portal-page";
import { ButtonAnchor, ButtonLink } from "@/components/ui/button";
import type { MissGroup, ReviewItem } from "@/components/mocks/result-parts";
import { Chapter, ChapterNav } from "@/components/mocks/analysis/chapter";
import { MarksWaterfall } from "@/components/mocks/analysis/marks-waterfall";
import { QuestionExplorer } from "@/components/mocks/analysis/question-explorer";
import { ScoreHero } from "@/components/mocks/analysis/score-hero";
import { SectionsChart } from "@/components/mocks/analysis/sections-chart";
import { TimeChart } from "@/components/mocks/analysis/time-chart";
import { WhereToWork } from "@/components/mocks/analysis/where-to-work";
import { GamePlan } from "@/components/mocks/analysis/game-plan";
import { StrengthMap } from "@/components/mocks/analysis/strength-map";
import { Reveal } from "@/components/ui/motion";
import { takeaways, verdict } from "@/lib/mock-insights";
import { MISS_LABEL, MIN_COHORT_FOR_PERCENTILE, mmss, paceSec, type MissKind } from "@/lib/mock-analysis";
import { headline, marksWaterfall, sectionStats, timeBuckets } from "@/lib/mock-story";
import { adviceFor, attemptOrder, topicStats, whatIf } from "@/lib/mock-plan";
import { topicLabel } from "@/lib/mock-topics";

export interface AdminViewing { name: string; backHref: string }
const num = (n: number) => n.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");

const NAV = [
  { id: "marks", label: "Where marks went" }, { id: "next", label: "What to do next" }, { id: "plan", label: "Game plan" }, { id: "time", label: "Time" }, { id: "sections", label: "Sections" }, { id: "work", label: "Strengths" }, { id: "paper", label: "Your paper" },
];

/**
 * The analysis of one finished mock, as a story: the score, where the marks went, what to do next, how the time went, how each section went,
 * what to revise, and then the paper itself with every solution. Replaces the earlier stack of cards.
 */
export function MockResultViewV2({ r, adminViewing, afterScore }: { r: ResultView; adminViewing?: AdminViewing; afterScore?: React.ReactNode }) {
  const a = r.analysis;
  const pace = paceSec(r.mock.durationMin * 60, a.results.length);
  const v = verdict(a.score, a.maxScore);
  const insights = takeaways(a, pace);
  const water = marksWaterfall(a);
  const topics = topicStats(a);
  const plan = whatIf(a);
  const order = attemptOrder(a);
  const priority = [...topics].filter((t) => t.kind !== "strong" && t.stake > 0).sort((x, y) => y.stake - x.stake).slice(0, 5);
  const n = a.correct + a.wrong + a.skipped;

  const review: ReviewItem[] = a.results.map((x) => {
    const q = r.questions.find((y) => y.id === x.id)!;
    return { number: x.number, section: x.sectionName, topic: x.topic, stem: q.stem, context: q.context as ReviewItem["context"], options: q.options, correct: q.correct, choice: x.choice, kind: q.kind, correctText: q.correctText, answerText: x.answerText, outcome: x.outcome, timeSec: x.timeSec, marksEarned: x.marksEarned, explanation: q.explanation, cohortPct: q.cohortCorrectPct, miss: x.miss };
  });
  const groups: MissGroup[] = (Object.keys(MISS_LABEL) as MissKind[]).filter((k) => a.misses[k].length > 0).map((k) => ({ kind: k, title: MISS_LABEL[k].title, hint: MISS_LABEL[k].hint, numbers: a.misses[k], tone: ["rushed", "sink", "second-guess", "approach"].includes(k) ? "wrong" : "skip" }));
  const revisit = a.byTopic.filter((t) => t.b.correct < t.b.total).slice(0, 8);
  const strong = [...a.byTopic].reverse().filter((t) => t.b.correct === t.b.total && t.b.total > 0).slice(0, 5).map((t) => t.name);

  const pctile = r.cohort.percentile;
  const stats = [
    { label: "Accuracy", value: `${a.accuracy}%`, note: `${a.correct} of ${a.attempted} attempted were right` },
    { label: "Attempted", value: `${a.attempted} of ${n}`, note: `${a.attemptRate}% of the paper` },
    { label: "Time used", value: mmss(a.timeUsedSec), note: `of ${r.mock.durationMin}:00` },
    pctile !== null ? { label: "Percentile", value: `${pctile}`, note: `Among ${r.cohort.attempts} students${r.cohort.avgScore !== null ? ` · average ${r.cohort.avgScore}` : ""}` } : { label: "Percentile", value: "Soon", note: `Shown once ${MIN_COHORT_FOR_PERCENTILE} students have taken this mock` },
  ];
  const wrongStep = water.steps.find((s) => s.key === "wrong");
  const note = a.avoidableNegative > 0 && wrongStep ? `About ${num(a.avoidableNegative)} of the marks lost to wrong answers went on ones you rushed or changed your mind about: those were the cheapest to win back.` : null;

  return (
    <PortalPage width="max-w-[1100px]">
      {adminViewing && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-line bg-gold-tint px-4 py-3 text-[12.5px] text-gold-deep">
          <span><b>Viewing {adminViewing.name}&apos;s result as admin.</b> This is exactly what the student sees.</span>
          <Link href={adminViewing.backHref} className="font-semibold text-gold-deep underline">Back to {adminViewing.name}</Link>
        </div>
      )}

      <ScoreHero eyebrow={`${r.mock.title} · your result`} score={a.score} max={a.maxScore} verdict={v.word} line={v.line} story={headline(a)} stats={stats}>
        <ButtonAnchor href={`/api/mocks/${r.attemptId}/report`} download variant="onDark"><Download className="size-4" aria-hidden />Download the PDF report</ButtonAnchor>
        <ButtonLink href="/student/mocks" variant="secondary" className="border-white/15 bg-white/10 text-surface hover:bg-white/15">All my mocks</ButtonLink>
        {(a.separate.length > 0 || a.freeSkips !== null) && (
          <p className="basis-full text-[12px] leading-[1.6] text-dark-soft">
            {a.separate.length > 0 && <>This score is for <b className="text-surface">Part 1</b> only; it is what the percentile is based on. {a.separate.map((p) => <span key={p.name}><b className="text-surface">{p.name}</b>: {num(p.score)} / {p.maxScore}, scored apart. </span>)}</>}
            {a.freeSkips !== null && <>Blank answers: <b className="text-surface">{a.skipped}</b>. The first {a.freeSkips} are free; {a.skipPenalty > 0 ? <>the rest cost <b className="text-surface">−{num(a.skipPenalty)}</b>, already taken off.</> : "you are within that, so nothing was taken off."}</>}
          </p>
        )}
      </ScoreHero>

      {afterScore}

      <div className="mt-2"><ChapterNav items={NAV} /></div>

      <div className="mt-4 flex flex-col gap-12">
        <Chapter id="marks" n="01" title="Where your marks went" lead="From a perfect paper down to your score, one kind of mistake at a time.">
          <MarksWaterfall w={water} note={note} />
        </Chapter>

        <Chapter id="next" n="02" title="What to do next" lead="The few things that would move your score the most, in order.">
          <ol className="flex flex-col">
            {insights.map((x, i) => (
              <Reveal as="li" key={x.title} delay={i * 80} className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-2 border-b border-line-soft py-5 first:pt-0 last:border-b-0">
                <span className={`font-display text-[40px] font-bold leading-none ${x.tone === "good" ? "text-teal" : x.tone === "bad" ? "text-oxblood" : "text-gold"}`}>{"ABCDEFGH"[i]}</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-faint">{x.tone === "good" ? "Keep doing" : "Fix"}</p>
                  <h3 className="mt-0.5 font-display text-[19px] font-bold leading-[1.25] text-ink">{x.title}</h3>
                  <p className="mt-1.5 max-w-[62ch] text-[13.5px] leading-[1.7] text-ink-muted">{x.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </Chapter>

        <Chapter id="plan" n="03" title="Your game plan" lead="Where this paper could have landed, the topics worth the most marks, and the order to attempt the sections in.">
          <GamePlan w={plan} order={order} topics={priority.map((t) => ({ name: t.name, label: t.label, section: t.section, stake: t.stake, kind: t.kind, advice: adviceFor(t), hasMissed: t.wrong + t.skipped > 0 }))} />
        </Chapter>

        <Chapter id="time" n="04" title="Where your time went" lead="One dot for every question: how long it took, and how it ended.">
          <TimeChart points={a.results.map((x) => ({ number: x.number, timeSec: x.timeSec, outcome: x.outcome, section: x.sectionName }))} pace={pace} buckets={timeBuckets(a, pace)} />
          {r.tabSwitches > 0 && <p className="mt-6 flex items-start gap-2 rounded-xl bg-gold-tint p-3.5 text-[12.5px] leading-[1.55] text-gold-deep"><Eye aria-hidden className="mt-0.5 size-4 flex-none" />You left the exam tab {r.tabSwitches} time{r.tabSwitches === 1 ? "" : "s"}. On the real exam that is not possible, so try to stay on the paper.</p>}
        </Chapter>

        <Chapter id="sections" n="05" title="Section by section" lead="How much of each section's marks you kept, whether you were fast or slow in it, and the topics inside it.">
          <SectionsChart rows={sectionStats(a, pace).map((row) => ({ ...row, topics: topics.filter((t) => t.section === row.name).sort((x, y) => x.pctCorrect - y.pctCorrect).map((t) => ({ label: t.label, correct: t.correct, wrong: t.wrong, skipped: t.skipped, total: t.total, avgSec: t.avgSec })) }))} />
        </Chapter>

        <Chapter id="work" n="06" title="Strengths and weaknesses" lead="Every topic in the paper, shaded by how much you got right, then your skill areas weakest first.">
          <div className="mb-12">
            <StrengthMap sections={[...new Set(topics.map((t) => t.section))].map((name) => ({ name, pct: sectionStats(a, pace).find((x) => x.name === name)?.pct ?? 0, topics: topics.filter((t) => t.section === name).sort((x, y) => y.stake - x.stake || x.pctCorrect - y.pctCorrect).map((t) => ({ name: t.name, label: t.label, correct: t.correct, wrong: t.wrong, skipped: t.skipped, total: t.total, pctCorrect: t.pctCorrect, kind: t.kind })) }))} />
          </div>
          <h3 className="font-display text-[17px] font-bold text-ink">Skill areas, weakest first</h3>
          <div className="mt-4"><WhereToWork
            areas={a.byArea.slice(0, 7).map((t) => ({ name: t.name, correct: t.b.correct, total: t.b.total }))}
            topics={revisit.map((t) => ({ name: t.name, label: topicLabel("", t.name) ?? t.name, right: t.b.correct, total: t.b.total }))}
            strong={strong}
          /></div>
        </Chapter>

        <Chapter id="paper" n="07" title="Your paper" lead="Every question, why marks were lost, and the worked solutions.">
          <QuestionExplorer items={review} groups={groups} />
        </Chapter>
      </div>

      <p className="mt-6 flex items-start gap-2 text-[11.5px] text-ink-faint"><AlertTriangle aria-hidden className="mt-0.5 size-3.5 flex-none" />These are practice papers written by The Converts Club. Marks and percentiles are for practice and are not a prediction of the real exam result.</p>
    </PortalPage>
  );
}

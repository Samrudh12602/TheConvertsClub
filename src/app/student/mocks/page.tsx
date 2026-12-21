import { OpenExamButton } from "@/components/mocks/open-exam";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Clock, FileCheck2, Lock, Play } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { Empty, Kpi, KpiGrid, Panel, StatusPill } from "@/components/portal/ui";
import { FreeTestMocks } from "@/components/student/free-tests";
import { CatOffers, SnapAddonOffers, XatOffers } from "@/components/student/cat-offers";
import { CAT_ON, SNAP_ON } from "@/lib/cat";
import { SnapOffers } from "@/components/student/snap-offers";
import { ButtonLink } from "@/components/ui/button";
import { fmtWhen } from "@/lib/format";
import { listMocksFor } from "@/server/mocks";
import { holdingsFor, snapStanding } from "@/server/snap-offers";
import { db } from "@/lib/db";
import { requireStudent } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mocks" };

export default async function StudentMocksPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const user = await requireStudent();
  const sp = await searchParams;
  const [{ mocks: all, balances, access }, standing, holdings] = await Promise.all([listMocksFor(user.id, new Date(), { onlyMine: true }), snapStanding(db, user.id), holdingsFor(db, user.id)]);
  // A student sees only the exams they hold, and a tab only when they hold both. Someone who holds neither sees the plans and no mocks.
  const held = (["SNAP", "CAT", "XAT"] as const).filter((e) => access[e]);
  const asked = sp.exam === "cat" ? "CAT" : sp.exam === "snap" ? "SNAP" : sp.exam === "xat" ? "XAT" : null;
  const exam = asked && access[asked] ? asked : held[0] ?? null;
  if (exam === null) {
    return (
      <PortalPage width="max-w-[980px]">
        <FreeTestMocks userId={user.id} />
        <SnapOffers user={user} title="Pick a plan and take your first mock" lead="A mock is only worth the time you spend learning from it: every one ends with an analysis of exactly where your marks went." />
        {CAT_ON && <CatOffers user={user} title="Preparing for CAT? Take the CAT mocks" lead="The real CAT shape: 68 questions in three timed sections of 40 minutes, with MCQ and type-in answers. Or take a bundle and save." />}
        <XatOffers user={user} title="Preparing for XAT? Take the XAT mocks" lead="The real XAT shape: 95 questions in 3 hours, with Decision Making and General Knowledge. Or take a bundle and save." />
      </PortalPage>
    );
  }
  const cat = exam === "CAT";
  const xat = exam === "XAT";
  // The free test mocks have their own panel; this list is the series for the exam they hold.
  const mocks = all.filter((m) => m.exam === exam && !m.isTest);
  const done = mocks.filter((m) => m.attempt?.status === "SUBMITTED");
  const scores = done.map((m) => m.attempt!.score).filter((s): s is number => s !== null);
  const best = scores.length ? Math.max(...scores) : null;
  return (
    <PortalPage width="max-w-[980px]">
      {held.length > 1 && (
        <nav aria-label="Exam" className="flex gap-2">
          {(held.map((e) => [e, e.toLowerCase(), all.filter((m) => m.exam === e).length] as const)).map(([label, q, n]) => (
            <Link key={q} href={`/student/mocks?exam=${q}`} aria-current={exam === label ? "page" : undefined} className={`rounded-full px-4 py-2.5 text-[13px] font-semibold no-underline hover:no-underline ${exam === label ? "bg-ink text-white shadow-xs" : "border border-line bg-card text-ink-muted hover:border-ink hover:text-ink"}`}>{label} mocks <span className={exam === label ? "text-white/70" : "text-ink-faint"}>· {n}</span></Link>
          ))}
        </nav>
      )}
      <FreeTestMocks userId={user.id} />
      <KpiGrid>
        <Kpi label="Mocks left" value={xat ? balances.xat : cat ? balances.cat : balances.series} note={xat ? "XAT credits" : cat ? "CAT credits" : "SNAP credits"} icon={<FileCheck2 />} accent="oxblood" />
        <Kpi label="Taken" value={done.length} note="Analysis ready" icon={<CheckCircle2 />} accent="teal" />
        <Kpi label="Best score" value={best !== null ? best.toFixed(2).replace(/\.00$/, "") : "—"} note={cat ? "Out of 204" : xat ? "Part 1, out of 75" : "Out of 60"} icon={<BarChart3 />} accent="gold" />
        <Kpi label="Live now" value={mocks.filter((m) => m.released).length} note={`${mocks.length} published`} icon={<Play />} accent="indigo" />
      </KpiGrid>

      <Panel title={`${exam} mocks`} flush={false}>
        {mocks.length === 0 ? <Empty art="sessions">{xat ? "The XAT mocks are coming soon. Your XAT credits are in your account and will work the moment the first mock opens." : `No ${exam} mocks are live yet. The first one opens soon.`}</Empty> : (
          <ul className="flex flex-col gap-3">
            {mocks.map((m) => {
              const a = m.attempt;
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-card p-4 shadow-xs transition hover:shadow-card">
                  <span className={`flex size-11 flex-none items-center justify-center rounded-xl ${a?.status === "SUBMITTED" ? "bg-teal-tint text-teal" : "bg-oxblood-tint text-oxblood"}`}>{a?.status === "SUBMITTED" ? <CheckCircle2 className="size-5" aria-hidden /> : !m.released ? <Lock className="size-5" aria-hidden /> : <FileCheck2 className="size-5" aria-hidden />}</span>
                  <div className="min-w-[200px] flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold text-ink">{m.title}{m.isTest && <StatusPill tone="amber">Test mock</StatusPill>}</p>
                    <p className="mt-0.5 text-[12px] leading-[1.5] text-ink-faint">{m.questions} questions · {m.durationMin} minutes · {m.sections.length} sections{m.sectionMin ? ` of ${m.sectionMin} minutes each` : ""}{m.lastPartMin ? `, the last (${m.sections.at(-1)}) is ${m.lastPartMin} minutes and optional` : ""}</p>
                  </div>
                  {a?.status === "SUBMITTED" ? (
                    <><span className="tnum rounded-lg bg-surface px-3 py-2 font-display text-[16px] font-bold text-ink">{a.score?.toFixed(2).replace(/\.00$/, "")}</span><ButtonLink href={`/student/mocks/${a.id}`} variant="secondary">View analysis <ArrowRight className="size-4" aria-hidden /></ButtonLink></>
                  ) : a?.status === "IN_PROGRESS" ? (
                    <OpenExamButton slug={m.slug}><Clock className="size-4" aria-hidden />Continue the exam</OpenExamButton>
                  ) : !m.released ? (
                    <StatusPill tone="stone">{m.releaseAt ? `Opens ${fmtWhen(m.releaseAt)}` : "Coming soon"}</StatusPill>
                  ) : m.canStart ? (
                    <OpenExamButton slug={m.slug}><Play className="size-4" aria-hidden />Start the mock</OpenExamButton>
                  ) : (
                    <span className="text-[12px] font-medium text-ink-muted">{xat ? "Buy the XAT pack below to take it" : cat ? "Buy the CAT pack below to take it" : m.isTest ? "Buy the test mock below" : "Buy a pack below to take it"}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {xat ? (
        <>
          {SNAP_ON && <SnapAddonOffers user={user} />}
          {CAT_ON && <CatOffers user={user} title="Preparing for CAT too?" />}
        </>
      ) : cat ? (
        <>
          {SNAP_ON && <SnapAddonOffers user={user} />}
          <XatOffers user={user} title="Preparing for XAT too?" />
        </>
      ) : (
        <>
          {SNAP_ON && !((holdings.cat || holdings.xat) && !holdings.snap) && <SnapOffers user={user} title={standing.five ? "Want all 10? Add 5 more mocks" : standing.test ? "Ready for more? Take the full mocks" : "Pick a plan and take your first mock"} lead={standing.five ? undefined : "A mock is only worth the time you spend learning from it: every one ends with an analysis of exactly where your marks went."} />}
          {CAT_ON && <CatOffers user={user} title="Preparing for CAT too?" />}
          <XatOffers user={user} title="Preparing for XAT too?" />
        </>
      )}
      <p className="text-[11.5px] text-ink-faint">Each mock can be taken once, in one sitting, on a laptop or desktop. <Link href="/student/help" className="underline">Need help?</Link></p>
    </PortalPage>
  );
}

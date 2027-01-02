import Link from "next/link";
import { PortalPage } from "@/components/portal/portal-page";
import { Empty, StatusPill } from "@/components/portal/ui";
import { StageSelect } from "@/components/admin/application-stage-select";
import { PromoteButton } from "@/components/admin/promote-application";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { adminDb } from "@/server/demo";
import { fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentor applications" };

const STAGES = [["all", "Everyone"], ["NEW", "New"], ["SCREENING", "Screening"], ["TRIAL_MOCK", "Trial mock"], ["OFFER", "Offer"], ["ACCEPTED", "Accepted"], ["REJECTED", "Rejected"]] as const;

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const db = await adminDb();
  const { stage = "all" } = await searchParams;
  const all = await db.mentorApplication.findMany({ orderBy: { createdAt: "desc" } });
  const apps = stage === "all" ? all : all.filter((a) => a.stage === stage);
  return (
    <PortalPage>
      {all.length > 0 && <FilterTabs label="Stage" current={stage} tabs={STAGES.map(([id, label]) => ({ id, label, href: id === "all" ? "/admin/applications" : `/admin/applications?stage=${id}`, count: id === "all" ? all.length : all.filter((a) => a.stage === id).length }))} />}
      {apps.length === 0 ? <Empty>{all.length === 0 ? "No applications yet. Point people to /become-a-mentor." : "No one is at this stage."}</Empty> : (
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
          {apps.map((a) => (
            <div key={a.id} data-item className="flex flex-col gap-2 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="flex items-start gap-3">
                {a.photoKey ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private admin-only file, not an optimizable static asset
                  <img src={`/api/files/applications/${a.id}`} alt="" className="size-14 flex-none rounded-lg border border-line-soft object-cover" />
                ) : (
                  <span aria-hidden className="flex size-14 flex-none items-center justify-center rounded-lg border border-dashed border-line-strong text-[10px] text-ink-faint">No photo</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-sm font-bold leading-[1.3] text-ink">{a.name}</p>
                    {a.recommendedTier && <span className="flex-none rounded bg-oxblood px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">rec. {a.recommendedTier}</span>}
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-ink-faint">{a.institute}</p>
                  {a.linkedinUrl && <Link href={a.linkedinUrl} target="_blank" rel="noreferrer" className="mt-0.5 inline-block text-[11.5px] font-semibold">LinkedIn ↗</Link>}
                </div>
              </div>
              <p className="text-[12px] leading-[1.5] text-ink-2">{a.callsConverted}</p>
              {a.bio && (
                <div className="rounded-lg bg-surface px-3 py-2">
                  <p className="type-label text-ink-faint">For their public card</p>
                  <p className="mt-1 text-[12px] leading-[1.5] text-ink-2">{a.bio}</p>
                  {a.highlights.length > 0 && <p className="mt-1 text-[11.5px] text-ink-faint">{a.highlights.join(" · ")}</p>}
                  {a.examScores && <p className="mt-1 text-[11.5px] text-ink-faint">Scores: {a.examScores}</p>}
                  {a.goodFor.length > 0 && <p className="mt-1 text-[11.5px] text-ink-faint">Good for: {a.goodFor.join(", ")}</p>}
                </div>
              )}
              <p className="text-[11.5px] text-ink-faint">{a.email} · {a.phone} · {a.hoursPerWeek}h/wk · applied {fmtDate(a.createdAt)}</p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-2.5">
                {a.promotedMentorId ? (
                  <StatusPill tone="green">Promoted to mentor</StatusPill>
                ) : (
                  <>
                    <StageSelect id={a.id} stage={a.stage} />
                    <PromoteButton applicationId={a.id} defaultTier={a.recommendedTier ?? "JUNIOR"} />
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalPage>
  );
}

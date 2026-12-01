import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { getPublicMentors } from "@/lib/content";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Mentors",
  description: "Everyone here converted a call in the last two seasons.",
});
export const dynamic = "force-dynamic";

export default async function MentorsPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Our mentors" />;
  const mentors = await getPublicMentors();
  const demo = mentors.some((m) => m.demo);
  return (
    <DarkPage eyebrow="Mentors" lines={[{ text: "Who takes" }, { text: "your mock.", accent: true }]} sub="Everyone here converted a call in the last two seasons. We assign based on what you're preparing for and who is free.">
      {demo && <p className="rounded-2xl bg-gold/10 px-5 py-4 text-[13px] leading-[1.6] text-gold ring-1 ring-gold/30">Demo profiles, shown outside production only. Real profiles come from the mentors table and expose photo, name, college, a short bio and, once earned, a rating and session count.</p>}
      {mentors.length === 0 ? (
        <div className="glass-dark mx-auto max-w-[620px] rounded-3xl p-7 text-center text-[15px] leading-[1.7] text-dark-body ring-1 ring-white/10">Mentor profiles will be published here before the season opens.</div>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          {mentors.map((m, i) => (
            <Reveal key={m.id} as="li" delay={(i % 6) * 70} className="h-full">
              <Tilt3D className="h-full">
                <div className="glass-dark h-full rounded-3xl p-4 ring-1 ring-white/10">
                  {m.photoSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element -- dynamic/private-backed source, not an optimizable static asset
                    <img src={m.photoSrc} alt="" className="aspect-square w-full rounded-2xl object-cover ring-1 ring-white/15" />
                  ) : (
                    <div aria-hidden className="flex aspect-square w-full items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-3 text-center text-[12px] font-medium leading-[1.4] text-dark-muted">Photo</div>
                  )}
                  <h2 className="mt-4 font-display text-[18px] font-bold leading-tight text-surface">{m.name}</h2>
                  <p className="mt-1 text-[12px] font-semibold leading-[1.3] text-gold">{m.college}</p>
                  <p className="mt-2 text-pretty text-[13px] leading-[1.6] text-dark-soft">{m.bio}</p>
                  {(m.rating || (m.sessions ?? 0) > 0) && (
                    <p className="tnum mt-3 border-t border-white/10 pt-2.5 text-[12px] font-semibold text-dark-text">
                      {m.rating && <span>★ {m.rating.avg.toFixed(1)} <span className="font-normal text-dark-muted">({m.rating.count} ratings)</span></span>}
                      {m.rating && (m.sessions ?? 0) > 0 && <span className="text-dark-muted"> · </span>}
                      {(m.sessions ?? 0) > 0 && <span>{m.sessions} {m.sessions === 1 ? "session" : "sessions"} run</span>}
                    </p>
                  )}
                </div>
              </Tilt3D>
            </Reveal>
          ))}
        </ul>
      )}
    </DarkPage>
  );
}

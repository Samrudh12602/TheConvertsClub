import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { getPublicMentors } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { FounderResults, FounderScene, FounderSection, OpenMentorSlots } from "@/components/site/founder-profile";
import { Head } from "@/components/site/home-v2";
import { MENTORS_FOUNDER_ON } from "@/lib/about-flag";
import { OWNER } from "@/lib/owner-profile";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Mentors",
  description: MENTORS_FOUNDER_ON ? "Meet the founder, Samrudh Dhaimodkar, and the mentors who take your mock interviews, group discussions and reviews." : "Everyone here converted a call in the last two seasons.",
});
export const dynamic = "force-dynamic";

export default async function MentorsPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Our mentors" />;
  const mentors = await getPublicMentors();
  const demo = mentors.some((m) => m.demo);
  // Fill the last row of the grid with open places, and always leave at least one, so there is room for the next mentors.
  const slots = mentors.length === 0 ? 3 : 3 - (mentors.length % 3) || 3;
  return (
    <DarkPage
      eyebrow="Mentors"
      lines={[{ text: "Who takes" }, { text: "your mock.", accent: true }]}
      sub={MENTORS_FOUNDER_ON ? "Start with the founder, who takes the guidance calls and the one-to-one mock interviews himself. Then the mentors. We assign based on what you're preparing for and who is free." : "Everyone here converted a call in the last two seasons. We assign based on what you're preparing for and who is free."}
      actions={MENTORS_FOUNDER_ON ? <><ButtonLink href="/guidance" size="lg" className="min-h-[56px] rounded-2xl px-7" data-track="mentors_hero_call">Book a call with {OWNER.first}</ButtonLink><ButtonLink href="/become-a-mentor" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/25 bg-white/10 px-6 text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="mentors_hero_join">Become a mentor</ButtonLink></> : undefined}
      scene={MENTORS_FOUNDER_ON ? <FounderScene /> : undefined}
      rail={MENTORS_FOUNDER_ON ? [{ id: "top", label: "Start" }, { id: "founder", label: "Founder" }, { id: "converts", label: "Converts" }, { id: "team", label: "Mentors" }] : undefined}
    >
      {MENTORS_FOUNDER_ON && <FounderSection />}
      {MENTORS_FOUNDER_ON && <FounderResults />}
      {demo && <p className="rounded-2xl bg-gold/10 px-5 py-4 text-[13px] leading-[1.6] text-gold ring-1 ring-gold/30">Demo profiles, shown outside production only. Real profiles come from the mentors table and expose photo, name, college, a short bio and, once earned, a rating and session count.</p>}
      <section id="team" aria-labelledby="team-title" className="scroll-mt-24">
      <Head eyebrow="The mentors" id="team-title" title="Everyone here *converted a call.*" body={mentors.length === 0 ? "Mentor profiles are published here as each mentor joins. The first places are open." : "Each of them converted a call in the last two seasons, and takes mocks, GDs and reviews with you."} center />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <OpenMentorSlots count={slots} delayFrom={mentors.length} />
        </ul>
      </section>
    </DarkPage>
  );
}

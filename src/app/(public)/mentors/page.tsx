import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { CountUp, Reveal } from "@/components/ui/motion";
import { getPublicMentors } from "@/lib/content";
import { ButtonLink } from "@/components/ui/button";
import { FounderCard, MentorCard, OpenMentorSlots } from "@/components/site/mentor-card";
import { Head } from "@/components/site/home-v2";
import { MENTORS_FOUNDER_ON } from "@/lib/about-flag";
import { LAST_SEASON_CONVERTS } from "@/lib/owner-profile";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Mentors",
  description: "The mentors who take your mock interviews, group discussions and reviews, and the calls we helped convert last season.",
});
export const dynamic = "force-dynamic";

export default async function MentorsPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Our mentors" />;
  const mentors = await getPublicMentors();
  const demo = mentors.some((m) => m.demo);
  const founder = MENTORS_FOUNDER_ON ? 1 : 0;
  // Fill the last row of the grid with open places, and always leave at least one, so there is room for the next mentors.
  const shown = mentors.length + founder;
  const slots = shown === 0 ? 3 : 3 - (shown % 3) || 3;
  return (
    <DarkPage
      eyebrow="Mentors"
      lines={[{ text: "Who takes" }, { text: "your mock.", accent: true }]}
      sub="People who have been through the process. We assign based on what you're preparing for and who is free."
      actions={<><ButtonLink href="/guidance" size="lg" className="min-h-[56px] rounded-2xl px-7" data-track="mentors_hero_call">Book a guidance call</ButtonLink><ButtonLink href="/become-a-mentor" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/25 bg-white/10 px-6 text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="mentors_hero_join">Become a mentor</ButtonLink></>}
    >
      {demo && <p className="rounded-2xl bg-gold/10 px-5 py-4 text-[13px] leading-[1.6] text-gold ring-1 ring-gold/30">Demo profiles, shown outside production only. Real profiles come from the mentors table and expose photo, name, college, a short bio and, once earned, a rating and session count.</p>}
      <section id="team" aria-labelledby="team-title" className="scroll-mt-24">
        <Head eyebrow="The team" id="team-title" title="Our *mentors.*" center />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {founder === 1 && <li className="h-full"><Tilt3D className="h-full"><FounderCard /></Tilt3D></li>}
          {mentors.map((m, i) => (
            <Reveal key={m.id} as="li" delay={((i + founder) % 6) * 70} className="h-full">
              <Tilt3D className="h-full"><MentorCard m={m} /></Tilt3D>
            </Reveal>
          ))}
          <OpenMentorSlots count={slots} delayFrom={shown} />
        </ul>
      </section>
      <section id="converts" aria-labelledby="converts-title" className="scroll-mt-24">
        <Head eyebrow="Last season" id="converts-title" title="Calls we helped *convert.*" center />
        <ul className="flex flex-wrap justify-center gap-4">
          {LAST_SEASON_CONVERTS.map((c, i) => (
            <Reveal key={c.school} as="li" delay={i * 70} className="w-[calc(50%-8px)] sm:w-[200px]">
              <div className="glass-dark flex h-full flex-col items-center gap-2 rounded-3xl px-4 py-6 text-center ring-1 ring-gold/30">
                <p className="tnum bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[46px] font-extrabold leading-none text-transparent"><CountUp value={c.n} />+</p>
                <p className="text-[13.5px] font-semibold leading-[1.4] text-surface">{c.school}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-5 text-center text-[12px] leading-[1.6] text-dark-muted">The Converts Club is independent and not affiliated with any college or institute.</p>
      </section>
    </DarkPage>
  );
}

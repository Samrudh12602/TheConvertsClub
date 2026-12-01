import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { getResults } from "@/lib/content";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({ title: "Results", description: "What last season's students converted." });
export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Results" />;
  const results = await getResults();
  return (
    <DarkPage eyebrow="Results" lines={[{ text: "What last season's" }, { text: "students converted.", accent: true }]} sub="Only verified results, each from a student who agreed to share it.">
      {results === null ? (
        <div className="glass-dark mx-auto max-w-[620px] rounded-3xl p-7 text-center text-[15px] leading-[1.7] text-dark-body ring-1 ring-white/10">We&apos;ll publish verified season results here, each one from a student who agreed to share it.</div>
      ) : (
        <>
          {results.isDemo && <p className="rounded-2xl bg-gold/10 px-5 py-4 text-[13px] leading-[1.6] text-gold ring-1 ring-gold/30">Placeholder figures, shown outside production only. Replace with your verified season numbers before launch: every claim here needs a student who consented to it.</p>}
          {results.stats && (
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
              {results.stats.map((r, i) => (
                <Reveal key={r.label} as="li" delay={i * 70} className="h-full"><div className="beam glass-dark relative h-full rounded-3xl p-6 ring-1 ring-white/10"><p className="tnum bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[40px] font-extrabold leading-none text-transparent">{r.value}</p><p className="mt-3 text-[13px] leading-normal text-dark-soft">{r.label}</p></div></Reveal>
              ))}
            </ul>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            {results.testimonials.map((t, i) => (
              <Reveal key={t.quote} delay={(i % 4) * 70} className="h-full"><Tilt3D className="h-full"><figure className="glass-dark h-full rounded-3xl p-6 ring-1 ring-white/10"><blockquote className="text-pretty text-[15.5px] leading-[1.7] text-dark-text">{t.quote}</blockquote><figcaption className="mt-4 border-t border-white/10 pt-3 text-[12.5px] font-semibold leading-[1.4] text-gold">{t.who}</figcaption></figure></Tilt3D></Reveal>
            ))}
          </div>
        </>
      )}
    </DarkPage>
  );
}

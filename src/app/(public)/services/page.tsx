import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { getServices } from "@/lib/content";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "Services",
  description: "Mock PIs, GD/GE, WAT evaluation, SOP review, strategy calls and quick guidance.",
});
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="Services" />;
  const services = await getServices();
  return (
    <DarkPage eyebrow="Services" lines={[{ text: "What we" }, { text: "actually do.", accent: true }]} sub="Mock interviews, group discussions, written tests, SOP reviews and one-to-one calls, from people who converted.">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <Reveal key={s.name} delay={(i % 6) * 70} className="h-full">
            <Tilt3D className="h-full">
              <div className="glass-dark relative flex h-full flex-col rounded-3xl p-6 ring-1 ring-white/10">
                <div className="flex items-baseline justify-between gap-2.5">
                  <h2 className="font-display text-[20px] font-bold leading-[1.25] text-surface">{s.name}</h2>
                  <p className="tnum whitespace-nowrap rounded-full bg-gold/15 px-2.5 py-1 text-[12px] font-bold leading-none text-gold">{s.price}</p>
                </div>
                <p className="mt-3 flex-1 text-pretty text-[14px] leading-[1.65] text-dark-soft">{s.body}</p>
                <p className="mt-4 border-t border-white/10 pt-3 text-[12px] font-medium leading-normal text-dark-muted">{s.meta}</p>
              </div>
            </Tilt3D>
          </Reveal>
        ))}
      </div>
    </DarkPage>
  );
}

import { PageHero, type HeroLine } from "@/components/fx/page-hero";
import { PageShell, type RailItem } from "@/components/fx/shell";

/** A whole redesigned page: the dark frame, an opening, and a roomy column for the sections. Pass `wide` false for a reading-width column. */
export function DarkPage({ eyebrow, icon, lines, sub, actions, scene, rail = [], children, narrow }: { eyebrow: string; icon?: React.ReactNode; lines: HeroLine[]; sub?: string; actions?: React.ReactNode; scene?: React.ReactNode; rail?: RailItem[]; children: React.ReactNode; narrow?: boolean }) {
  return (
    <PageShell rail={rail}>
      <PageHero eyebrow={eyebrow} icon={icon} lines={lines} sub={sub} actions={actions} scene={scene} />
      <div className={`mx-auto flex w-full flex-col gap-16 px-5 pb-16 pt-14 sm:gap-24 sm:pb-24 sm:pt-20 ${narrow ? "max-w-[820px]" : "max-w-[1120px]"}`}>{children}</div>
    </PageShell>
  );
}

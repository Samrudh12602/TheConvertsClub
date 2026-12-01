import { Fragment } from "react";
import { HeroStage } from "@/components/fx/hero-stage";
import { Words } from "@/components/fx/hero";
import { Particles } from "@/components/fx/particles";

export interface HeroLine { text: string; accent?: boolean }

/**
 * The opening of a redesigned page: dark colour fields, a grid, drifting gold motes, a badge, a headline that rises word by word, a line under it,
 * the buttons, and (optionally) a 3D scene beside it. Pages with only text get a roomy single column. `scene` is drawn by HeroScene-style
 * components that read the stage's CSS variables.
 */
export function PageHero({ eyebrow, icon, lines, sub, actions, scene, id = "top", motes = true }: { eyebrow: string; icon?: React.ReactNode; lines: HeroLine[]; sub?: string; actions?: React.ReactNode; scene?: React.ReactNode; id?: string; motes?: boolean }) {
  const counts = lines.map((l) => l.text.split(" ").length);
  const starts = counts.map((_, i) => counts.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <HeroStage id={id} className="relative isolate overflow-hidden bg-night text-surface">
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
      <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      {motes && <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />}
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
      <div className={scene ? "relative mx-auto grid max-w-[1180px] items-center gap-6 px-5 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.02fr] lg:gap-10 lg:pb-20" : "relative mx-auto max-w-[900px] px-5 pb-16 pt-14 sm:pb-24 sm:pt-20"}>
        <div className="min-w-0">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[11.5px] font-semibold leading-none text-gold">{icon}{eyebrow}</span>
          <h1 className="mt-6 font-display text-[38px] font-bold leading-[1.05] tracking-[-0.01em] text-surface sm:text-[56px]">
            {lines.map((l, i) => <Fragment key={i}><Words text={l.text} from={starts[i]} className={l.accent ? "bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" : undefined} /></Fragment>)}
          </h1>
          {sub && <p className="mt-6 max-w-[52ch] animate-fade-up text-pretty text-[16.5px] leading-[1.7] text-dark-body [animation-delay:500ms]">{sub}</p>}
          {actions && <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-4 [animation-delay:600ms]">{actions}</div>}
        </div>
        {scene}
      </div>
    </HeroStage>
  );
}

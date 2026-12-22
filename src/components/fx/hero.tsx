import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight, PhoneCall, ShieldCheck, Sparkles, Target, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EXAMS_LABEL } from "@/lib/cat";
import { HeroScene } from "./hero-scene";
import { InterviewScene } from "./interview-scene";
import { LivePacks } from "@/components/site/institute-logo";
import type { Institute } from "@/lib/interview-prep";
import { HeroStage } from "./hero-stage";
import { Magnetic } from "./magnetic";
import { Particles } from "./particles";

/** The headline, one word at a time. Pure CSS, so it plays before any script loads and the words are real text for search and screen readers. */
export function Words({ text, from = 0, className }: { text: string; from?: number; className?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={`${w}${i}`}>
          <span className="inline-block [perspective:600px]"><span className={`anim-rise inline-block ${className ?? ""}`} style={{ animationDelay: `${40 + (from + i) * 55}ms` }}>{w}</span></span>{" "}
        </Fragment>
      ))}
    </>
  );
}

export function HomeHeroImmersive({ freeHref, guidancePrice, interviewLive = false, institutes = [] }: { freeHref: string; guidancePrice: string; interviewLive?: boolean; institutes?: Institute[] }) {
  return (
    <HeroStage id="top" className="relative isolate overflow-hidden bg-night text-surface">
      {/* atmosphere: two drifting colour fields, a faint grid, film grain, and a glow under the pointer */}
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
      <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <span aria-hidden className="cursor-glow pointer-events-none absolute inset-0 -z-10 hidden lg:block" />
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />

      <div className="relative mx-auto grid min-h-[calc(100svh-64px)] max-w-[1180px] items-center gap-6 px-5 pb-20 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.02fr] lg:gap-10 lg:pb-24 lg:pt-12">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[11.5px] font-semibold leading-none text-gold ring-1 ring-white/5 animate-fade-up">
            <Sparkles className="size-3.5" aria-hidden />{interviewLive ? "MBA interview prep and one-to-one guidance" : "MBA admissions, from the first mock to the final call"}
          </span>
          <h1 className="mt-6 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.01em] text-surface sm:text-[60px] lg:text-[66px]">
            {interviewLive ? <>
              <Words text="Plan the route." />
              <Words text="Ace the interview." from={3} className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" />
              <Words text="Convert the call." from={6} />
            </> : <>
              <Words text="Crack the exam." />
              <Words text="Plan the route." from={3} className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" />
              <Words text="Convert the call." from={6} />
            </>}
          </h1>
          <p className="mt-6 max-w-[52ch] text-pretty text-[16.5px] leading-[1.7] text-dark-body animate-fade-up [animation-delay:420ms]">
            {interviewLive
              ? `One-to-one guidance calls${guidancePrice ? ` from ${guidancePrice}` : ""}. Mock interviews, group discussions, WAT and SOP reviews, and packs built around the interview round you were called to, from people who have been through admissions. And ${EXAMS_LABEL} mocks on the real exam screen.`
              : `Mocks that behave like the real ${EXAMS_LABEL}, with an analysis of exactly where your marks went. One-to-one guidance from people who have been through admissions. And interview preparation is coming soon.`}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 animate-fade-up [animation-delay:520ms]">
            <Magnetic>
              <Link href={interviewLive ? "/packages" : freeHref} data-track={interviewLive ? "home_start_prep" : "home_start_mock"} className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 transition hover:no-underline hover:brightness-105 active:scale-[0.98]">
                <span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" />
                <span className="relative">{interviewLive ? "See interview prep" : "Take a free test mock"}</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden />
              </Link>
            </Magnetic>
            <Magnetic strength={0.2}>
              <ButtonLink href="/guidance" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="home_start_call">
                <PhoneCall className="size-4" aria-hidden />{guidancePrice ? `Book a guidance call · ${guidancePrice}` : "Book a guidance call"}
              </ButtonLink>
            </Magnetic>
            {interviewLive && <Link href={freeHref} data-track="home_start_mock" className="text-[13.5px] font-semibold text-gold no-underline underline-offset-4 hover:underline">Free XAT mock</Link>}
          </div>
          {interviewLive && institutes.length > 0 && <LivePacks institutes={institutes} onTrack="home_hero_live" className="mt-7 animate-fade-up [animation-delay:580ms]" />}
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-dark-soft animate-fade-up [animation-delay:620ms]">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Original papers, honest analysis"], [Video, "Real people on Zoom"]] as const).map(([Icon, t]) => (
              <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-gold"><Icon className="size-3.5" aria-hidden /></span>{t}</li>
            ))}
          </ul>
        </div>
        {interviewLive ? <InterviewScene guidancePrice={guidancePrice} institutes={institutes} /> : <HeroScene />}
      </div>

      <a href="#journey" aria-label="Scroll to see how it works" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-dark-muted no-underline hover:text-gold hover:no-underline sm:flex">
        Scroll
        <span className="relative h-8 w-[18px] rounded-full border border-white/25"><span className="anim-cue absolute left-1/2 top-1.5 size-1.5 -translate-x-1/2 rounded-full bg-gold" /></span>
      </a>
    </HeroStage>
  );
}

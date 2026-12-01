import type { Metadata } from "next";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { ApplyForm } from "@/components/site/apply-form";
import { FxIconView, RotatingWords, Spot } from "@/components/site/fx";
import { DarkPage } from "@/components/fx/dark-page";
import { DrawTimeline } from "@/components/fx/draw-timeline";
import { Magnetic } from "@/components/fx/magnetic";
import { RevealWords } from "@/components/fx/reveal-words";
import { Tilt3D } from "@/components/fx/tilt3d";
import { HoursPicker } from "@/components/site/hours-picker";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "Become a mentor",
  description: "Take mock interviews on your own hours, paid per session, with no minimum commitment. For people who recently converted an MBA call.",
};

const STEPS = [
  { icon: "send", label: "Step 1", title: "Apply", body: "Tell us where you converted and how many hours you can give. It takes about three minutes." },
  { icon: "shield", label: "Step 2", title: "We review and you sign the Mentor Agreement", body: "If we would like to move forward, we email you. You agree to the Mentor Agreement and Privacy Policy before you start." },
  { icon: "hours", label: "Step 3", title: "Publish your hours", body: "Choose the windows you are free. Nothing is assigned outside them, and you can pause any time." },
  { icon: "pay", label: "Step 4", title: "Take sessions, submit feedback, get paid", body: "Pay accrues the moment you submit feedback, not when the student pays. Rates are fixed and visible in your portal." },
] as const;

export default async function BecomeAMentorPage() {
  return (
    <DarkPage
      eyebrow="Become a mentor"
      icon={<Sparkles className="size-3.5" aria-hidden />}
      lines={[{ text: "You converted. Someone a year behind you is about to" }, { text: "freeze in the same room.", accent: true }]}
      sub="Take mocks on your own hours, paid per session, with no minimum commitment. Most mentors do four to eight a week through February."
      actions={<>
        <Magnetic><a href="#apply" data-track="mentor_apply_top" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">Apply now</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></a></Magnetic>
        <a href="#how" className="inline-flex min-h-[56px] items-center rounded-2xl border border-white/20 bg-white/[0.08] px-6 text-[14.5px] font-semibold text-surface no-underline hover:bg-white/15 hover:no-underline">How it works</a>
      </>}
      scene={<Reveal delay={150}><div className="mx-auto w-full max-w-[520px]"><p className="mb-4 min-h-[1.6em] text-center text-[17px] font-semibold text-white/90 sm:text-[19px]">Help them with <RotatingWords className="text-[#E3B35A]" words={["a mock interview.", "honest, specific feedback.", "a plan for the call."]} /></p><HoursPicker /></div></Reveal>}
      rail={[]}
    >
      <section aria-label="Why mentor" className="grid gap-5 md:grid-cols-3">
        {([["pay", "Paid per session", "Rates are fixed and visible in your portal. Pay accrues the moment you submit feedback, not when the student pays.", false], ["hours", "Your hours", "Publish the hours you are free. Nothing is assigned outside them. Pause any time.", false], ["mentor", "Referral bonus", "Students who join with your code earn you a bonus on top of your per-session pay. The terms are in your Mentor Agreement.", true]] as const).map(([icon, t, b, gold], i) => (
          <Reveal key={t} delay={i * 100} className="h-full">
            <Tilt3D className="h-full">
              <Spot className={`glass-dark h-full rounded-3xl p-6 ring-1 ${gold ? "ring-gold/40" : "ring-white/10"}`}>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.4)]"><FxIconView name={icon} className="size-6" /></span>
                <h2 className="mt-5 font-display text-[22px] font-bold leading-tight text-surface">{t}</h2>
                <p className="mt-2 text-[14px] leading-[1.7] text-dark-soft">{b}</p>
              </Spot>
            </Tilt3D>
          </Reveal>
        ))}
      </section>

      <section id="how" aria-labelledby="how-title" className="grid scroll-mt-24 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal><p className="type-eyebrow text-gold">How it works</p></Reveal>
          <RevealWords id="how-title" text="From application to *your first session*" className="mt-4 font-display text-[32px] font-bold leading-[1.08] text-surface sm:text-[42px]" />
          <p className="mt-6 text-[14px] font-semibold text-surface">Who we are looking for</p>
          <ul className="mt-3 flex flex-col gap-3">
            {["Someone who recently converted an MBA call", "Comfortable giving honest, specific feedback", "A few hours a week you can reliably give"].map((t) => <li key={t} className="flex items-start gap-3 text-[14px] leading-[1.55] text-dark-text"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal/30 text-teal-line"><Check className="size-3" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <div className="glass-dark rounded-[32px] px-5 py-9 ring-1 ring-white/10 sm:px-10 sm:py-12"><DrawTimeline items={STEPS.map((s) => ({ when: s.label, what: s.title, more: s.body }))} /></div>
      </section>

      <section id="apply" aria-label="Apply" className="grid scroll-mt-24 items-start gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12">
        <div className="lg:sticky lg:top-28">
          <Reveal><p className="type-eyebrow text-gold">Apply</p></Reveal>
          <RevealWords text="Ready when *you are.*" className="mt-4 font-display text-[32px] font-bold leading-[1.08] text-surface sm:text-[42px]" />
          <Reveal delay={150}><p className="mt-4 text-[15.5px] leading-[1.7] text-dark-body">Fill in the form and we will read it ourselves. If we would like to move forward, we email you.</p></Reveal>
          <ul className="mt-6 flex flex-col gap-3 text-[14px] text-dark-text">
            {["No minimum commitment", "Pay accrues when you submit feedback", "You choose and can pause your hours"].map((t) => <li key={t} className="flex items-center gap-3"><span className="flex size-5 flex-none items-center justify-center rounded-full bg-gold text-[#16130F]"><Check className="size-3" aria-hidden /></span>{t}</li>)}
          </ul>
          <p className="mt-6 text-[12.5px] text-dark-muted">See the <Link href="/mentor-agreement" className="text-dark-soft underline">Mentor Agreement</Link> before you apply.</p>
        </div>
        <Reveal delay={100}><ApplyForm /></Reveal>
      </section>
    </DarkPage>
  );
}

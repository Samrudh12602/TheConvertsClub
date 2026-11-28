import type { Metadata } from "next";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { ApplyForm } from "@/components/site/apply-form";
import { FxIconView, RotatingWords, ScrollProgress, ScrollTimeline, Spot, Stat } from "@/components/site/fx";
import { HoursPicker } from "@/components/site/hours-picker";
import { Reveal } from "@/components/ui/motion";
import { getPolicy } from "@/lib/settings-db";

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
  const p = await getPolicy();
  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-12 px-5 pb-6 pt-5 sm:gap-16">
      <ScrollProgress />

      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden rounded-[32px] bg-night text-surface shadow-pop ring-1 ring-white/10">
        <span aria-hidden className="absolute -left-24 -top-24 size-[420px] animate-glow rounded-full bg-oxblood/55 blur-3xl" />
        <span aria-hidden className="absolute -bottom-32 right-0 size-[380px] animate-glow rounded-full bg-gold/30 blur-3xl [animation-delay:2s]" />
        <span aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><Sparkles className="size-3.5" aria-hidden />Become a mentor</span>
            <h1 className="mt-5 animate-fade-up font-display text-[36px] font-extrabold leading-[1.06] tracking-tight [animation-delay:80ms] sm:text-[52px]">You converted. Someone a year behind you is about to <span className="bg-gradient-to-r from-[#E3B35A] via-[#f3d28b] to-[#E3B35A] bg-clip-text text-transparent">freeze in the same room.</span></h1>
            <p className="mt-4 min-h-[1.6em] animate-fade-up text-[17px] font-semibold leading-[1.4] text-white/90 [animation-delay:160ms] sm:text-[19px]">Help them with <RotatingWords className="text-[#E3B35A]" words={["a mock interview.", "honest, specific feedback.", "a plan for the call."]} /></p>
            <p className="mt-3 max-w-[50ch] animate-fade-up text-[15px] leading-[1.7] text-white/75 [animation-delay:240ms]">Take mocks on your own hours, paid per session, with no minimum commitment. Most mentors do four to eight a week through February.</p>
            <div className="mt-7 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:320ms]">
              <a href="#apply" data-track="mentor_apply_top" className="group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 text-[14px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline shadow-glow transition-transform hover:-translate-y-0.5 hover:no-underline">
                <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 animate-sheen bg-white/45" />
                <span className="relative">Apply now</span><ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </a>
              <a href="#how" className="inline-flex min-h-12 items-center rounded-xl border border-white/25 bg-white/5 px-5 text-[14px] font-semibold text-white no-underline backdrop-blur transition-colors hover:bg-white/10 hover:no-underline">How it works</a>
            </div>
          </div>
          <Reveal delay={150}><HoursPicker /></Reveal>
        </div>
      </section>

      {/* ───── Perks ───── */}
      <section aria-label="Why mentor" className="grid gap-4 md:grid-cols-3">
        <Reveal className="h-full">
          <Spot className="h-full rounded-3xl border border-line bg-card p-6 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><FxIconView name="pay" className="size-5" /></span>
            <h2 className="mt-4 font-display text-[20px] font-bold leading-tight text-ink">Paid per session</h2>
            <p className="mt-2 text-[13.5px] leading-[1.7] text-ink-muted">Rates are fixed and visible in your portal. Pay accrues the moment you submit feedback, not when the student pays.</p>
          </Spot>
        </Reveal>
        <Reveal delay={100} className="h-full">
          <Spot className="h-full rounded-3xl border border-line bg-card p-6 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><FxIconView name="hours" className="size-5" /></span>
            <h2 className="mt-4 font-display text-[20px] font-bold leading-tight text-ink">Your hours</h2>
            <p className="mt-2 text-[13.5px] leading-[1.7] text-ink-muted">Publish the hours you are free. Nothing is assigned outside them. Pause any time.</p>
          </Spot>
        </Reveal>
        <Reveal delay={200} className="h-full">
          <Spot className="h-full rounded-3xl border border-gold-line bg-gradient-to-br from-gold-tint via-white to-white p-6 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gold text-white shadow-glow"><FxIconView name="mentor" className="size-5" /></span>
            <h2 className="mt-4 font-display text-[20px] font-bold leading-tight text-ink">Referral bonus</h2>
            <div className="mt-2 grid grid-cols-2 gap-3 text-ink">
              <Stat value={p.referralBonusEvery} label="students who join with your code" />
              <Stat value={p.referralBonusPercent} suffix="%" label="of the fees they paid, on top of your pay" />
            </div>
          </Spot>
        </Reveal>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-24 grid gap-10 rounded-[32px] border border-line bg-card px-6 py-10 shadow-card sm:px-12 sm:py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <p className="type-eyebrow text-oxblood">How it works</p>
          <h2 id="how-title" className="type-display mt-3 text-ink">From application to your first session</h2>
          <p className="mt-5 text-[13px] font-semibold text-ink">Who we are looking for</p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {["Someone who recently converted an MBA call", "Comfortable giving honest, specific feedback", "A few hours a week you can reliably give"].map((t) => <li key={t} className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-ink-2"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal-tint text-teal"><Check className="size-3" aria-hidden /></span>{t}</li>)}
          </ul>
        </Reveal>
        <ScrollTimeline items={STEPS.map((s) => ({ icon: s.icon, label: s.label, title: s.title, body: s.body }))} />
      </section>

      {/* ───── Apply ───── */}
      <section id="apply" aria-label="Apply" className="scroll-mt-24 grid items-start gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12">
        <Reveal className="lg:sticky lg:top-24">
          <p className="type-eyebrow text-oxblood">Apply</p>
          <h2 className="type-display mt-3 text-ink">Ready when you are.</h2>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-ink-muted">Fill in the form and we will read it ourselves. If we would like to move forward, we email you.</p>
          <ul className="mt-5 flex flex-col gap-2.5 text-[13.5px] text-ink-2">
            {["No minimum commitment", "Pay accrues when you submit feedback", "You choose and can pause your hours"].map((t) => <li key={t} className="flex items-center gap-2.5"><span className="flex size-5 flex-none items-center justify-center rounded-full bg-gold text-white"><Check className="size-3" aria-hidden /></span>{t}</li>)}
          </ul>
        </Reveal>
        <Reveal delay={100}><ApplyForm /></Reveal>
      </section>
    </div>
  );
}

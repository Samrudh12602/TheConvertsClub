import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, PhoneCall } from "lucide-react";
import { CallQuiz } from "@/components/fx/call-quiz";
import { CallScene } from "@/components/fx/call-scene";
import { HeroStage } from "@/components/fx/hero-stage";
import { Words } from "@/components/fx/hero";
import { Magnetic } from "@/components/fx/magnetic";
import { Particles } from "@/components/fx/particles";
import { RevealWords } from "@/components/fx/reveal-words";
import { Tilt3D } from "@/components/fx/tilt3d";
import { WindowsDemo } from "@/components/fx/windows-demo";
import { COVER, STEPS, type GuidanceProducts } from "@/components/site/guidance-sections";
import { Head, HomeFaq } from "@/components/site/home-v2";
import { FeatureGridDark, StepsDark } from "@/components/site/snap-v2";
import { Price, buyHref } from "@/components/site/price";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

const rupees = (p: CatalogProduct) => formatPaise(priceView(p).payablePaise);

function CallCardDark({ product, label, bullets, best }: { product: CatalogProduct; label?: string; bullets: string[]; best?: boolean }) {
  return (
    <article className={clsx("glass-dark relative flex h-full flex-col rounded-3xl p-6 ring-1 sm:p-7", best ? "beam ring-gold/60" : "beam beam-teal ring-white/10")}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-[26px] font-bold leading-[1.15] text-surface">{product.name}</h3>
        {label && <span className={clsx("whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10.5px] font-extrabold leading-none", best ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]" : "bg-white/10 text-gold")}>{label}</span>}
      </div>
      <p className="mt-2 text-[13.5px] leading-[1.6] text-dark-soft">{product.summary}</p>
      <div className="mt-5 text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:text-[46px] [&_.font-display]:font-extrabold [&_.font-display]:text-transparent"><Price product={product} className="text-[38px]" strikeSize="text-sm" strikeClassName="text-dark-muted" onDark /></div>
      <ul className="mt-5 flex flex-1 flex-col gap-3">{bullets.map((b) => <li key={b} className="flex items-start gap-3 text-[14px] leading-[1.5] text-dark-text"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal/30 text-teal-line"><Check className="size-3" aria-hidden /></span>{b}</li>)}</ul>
      <ButtonLink href={buyHref(product)} variant="onDark" size="lg" className="mt-6 rounded-xl py-3.5" data-track={`guidance_buy_${product.slug}`}>Book the {product.name.toLowerCase()} <ArrowRight className="size-4" /></ButtonLink>
    </article>
  );
}

export function GuidancePageV2({ p, refundHours }: { p: GuidanceProducts; refundHours: number }) {
  const faqs = [
    { q: "Who will I talk to?", a: "An expert from our team who has been through the MBA admissions process and has helped many aspirants plan theirs." },
    { q: "How long is the call and how does it work?", a: "The guidance call is 30 minutes and the detailed strategy call is 45 minutes, both one-to-one. After you pay, you choose two 2-hour windows between 10 am and midnight, over the next three days or any later day. We pick one, set the exact time and email you the Zoom link. You can confirm it or suggest a change." },
    { q: "What should I bring?", a: "Your scores so far, the exams and dates you are considering, and your questions. A short list of colleges you like helps." },
    { q: "Why do you need my phone number?", a: "So we can reach you if the Zoom link is not enough, for example if you do not join. We do not share it. Please give a number you answer." },
    { q: "Can I get a refund?", a: `If you have not used the call, ask within ${refundHours} hours of paying and you get your money back. See our refund policy for the details.` },
    { q: "Do you guarantee admission?", a: "No. We give honest guidance and a plan. The result depends on your preparation and the exams." },
  ];
  const guideBullets = p.guide?.includes.length ? p.guide.includes : ["30 minutes, one-to-one on a call", "An honest read on where you stand"];
  const stratBullets = p.strategy?.includes.length ? p.strategy.includes : ["45 minutes, one-to-one on a call", "A detailed plan for your next steps"];
  return (
    <>
      <HeroStage id="top" className="relative isolate overflow-hidden bg-night text-surface">
        <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
        <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
        <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
        <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />
        <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
        <div className="relative mx-auto grid max-w-[1180px] items-center gap-6 px-5 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.02fr] lg:gap-10 lg:pb-20">
          <div className="min-w-0">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[11.5px] font-semibold leading-none text-gold"><PhoneCall className="size-3.5" aria-hidden />One-to-one guidance</span>
            <h1 id="g-title" className="mt-6 font-display text-[38px] font-bold leading-[1.05] tracking-[-0.01em] text-surface sm:text-[58px]">
              <Words text="Talk it through with" /><Words text="someone who has been there." from={4} className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" />
            </h1>
            <p className="mt-6 max-w-[50ch] animate-fade-up text-pretty text-[16.5px] leading-[1.7] text-dark-body [animation-delay:600ms]">A focused one-to-one call on your exam plan, your interview preparation and the colleges that fit your profile. Honest, practical, and you leave with a clear next step.</p>
            <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-4 [animation-delay:700ms]">
              <Magnetic><Link href="#which" data-track="guidance_hero_which" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">Which call is for me?</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></Link></Magnetic>
              {p.guide && <Magnetic strength={0.2}><ButtonLink href={buyHref(p.guide)} variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="guidance_hero_buy">Guidance call · {rupees(p.guide)}</ButtonLink></Magnetic>}
            </div>
          </div>
          <CallScene />
        </div>
      </HeroStage>

      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-16 pt-16 sm:gap-32 sm:pb-24 sm:pt-24">
        {p.guide && p.strategy && (
          <section id="which" aria-labelledby="which-title" className="relative scroll-mt-24 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <Reveal><p className="type-eyebrow text-gold">Not sure which one?</p></Reveal>
              <RevealWords id="which-title" text="Three questions. *One* honest answer." className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[46px]" />
              <Reveal delay={150}><p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-dark-body">Answer three quick questions and we will tell you which call fits, and why. If you are between the two, we will say so and point you to the shorter one.</p></Reveal>
              <Reveal delay={250}><p className="mt-4 text-[12.5px] leading-[1.6] text-dark-muted">Just want to go through one mock? A short review call is offered on your result page after you finish a mock.</p></Reveal>
            </div>
            <Reveal delay={120}>
              <CallQuiz
                guide={{ name: p.guide.name, minutes: 30, href: buyHref(p.guide), track: `guidance_buy_${p.guide.slug}`, price: <Price product={p.guide} className="text-[32px] text-ink" strikeSize="text-sm" />, blurb: p.guide.summary }}
                strategy={{ name: p.strategy.name, minutes: 45, href: buyHref(p.strategy), track: `guidance_buy_${p.strategy.slug}`, price: <Price product={p.strategy} className="text-[32px] text-ink" strikeSize="text-sm" />, blurb: p.strategy.summary }}
              />
            </Reveal>
          </section>
        )}

        <section id="calls" aria-labelledby="g-calls" className="scroll-mt-24">
          <Head eyebrow="Pick a call" id="g-calls" title="Quick guidance, or *a detailed plan.*" center />
          <div className="grid gap-5 md:grid-cols-2">
            {p.guide && <Reveal className="h-full"><Tilt3D className="h-full"><CallCardDark product={p.guide} label="30 minutes" bullets={guideBullets} /></Tilt3D></Reveal>}
            {p.strategy && <Reveal delay={100} className="h-full"><Tilt3D className="h-full"><CallCardDark best product={p.strategy} label={p.strategy.earlyBird && p.strategy.earlyBird.seatsLeft > 0 ? `Launch price · ${p.strategy.earlyBird.seatsLeft} left` : "45 minutes, detailed"} bullets={stratBullets} /></Tilt3D></Reveal>}
          </div>
        </section>

        <FeatureGridDark id="g-cover" eyebrow="What we cover" title="Everything that is on your mind, *in order.*" items={COVER.map((c) => [c.icon, c.title, c.body] as const)} />

        <section aria-labelledby="g-windows" className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Reveal><p className="type-eyebrow text-gold">We do the scheduling</p></Reveal>
            <RevealWords id="g-windows" text="You pick *two windows.* We do the rest." className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[46px]" />
            <Reveal delay={150}><p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-dark-body">After you pay, choose two 2-hour windows, between 10 am and midnight, over the next three days or any later day. We pick one, set the exact time and email you the Zoom link. You can confirm it or ask for a change in one click.</p></Reveal>
          </div>
          <Reveal delay={120}><WindowsDemo /></Reveal>
        </section>

        <StepsDark id="g-how" steps={STEPS} eyebrow="How it works" title="Four steps, and *we do the scheduling.*" />

        <HomeFaq items={faqs} title="Before you *book*" sub="Short, honest answers." />

        <Reveal>
          <section className="beam glass-dark relative overflow-hidden rounded-[32px] px-6 py-14 text-center ring-1 ring-white/10 sm:py-20">
            <span aria-hidden className="anim-aurora-a absolute left-1/2 top-0 -z-10 size-[460px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-oxblood/50 blur-[100px]" />
            <h2 className="font-display text-[32px] font-bold leading-[1.08] text-surface sm:text-[46px]">Ready to get clear?</h2>
            <p className="mx-auto mt-4 max-w-[48ch] text-[16px] leading-[1.7] text-dark-body">Preparing for the interviews too? The packs give you practice; the call turns it into a plan.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4"><Magnetic><ButtonLink href="#calls" variant="onDark" size="lg" className="min-h-[56px] rounded-2xl px-7 text-[15px]">Choose a call</ButtonLink></Magnetic><Magnetic strength={0.2}><ButtonLink href="/packages" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/10 px-7 text-[15px] text-surface hover:bg-white/15 hover:text-surface">See interview prep</ButtonLink></Magnetic></div>
          </section>
        </Reveal>
      </div>
    </>
  );
}

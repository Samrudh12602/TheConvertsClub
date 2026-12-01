import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Quote, Sparkles } from "lucide-react";
import { Count } from "@/components/mocks/analysis/count";
import { DarkPage } from "@/components/fx/dark-page";
import { DrawTimeline } from "@/components/fx/draw-timeline";
import { Magnetic } from "@/components/fx/magnetic";
import { RevealWords } from "@/components/fx/reveal-words";
import { Tilt3D } from "@/components/fx/tilt3d";
import { FxIconView } from "@/components/site/fx";
import { Head } from "@/components/site/home-v2";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { BUSINESS } from "@/lib/business";
import { FOUNDER } from "@/lib/founder";

/** The portrait, floating in 3D with three of the credentials circling it. Decorative apart from the photo's alt text. */
function FounderScene() {
  const chips = FOUNDER.credentials.slice(0, 3);
  return (
    <div className="relative mx-auto w-full max-w-[360px] animate-fade-up [animation-delay:300ms]">
      <span aria-hidden className="absolute inset-x-8 inset-y-10 -z-10 rounded-full bg-gold/30 blur-[80px]" />
      <span aria-hidden className="anim-spin-slow absolute -inset-6 rounded-[44px] border border-dashed border-gold/40" />
      <Tilt3D max={6}>
        <div className="overflow-hidden rounded-[32px] bg-white p-2 shadow-[0_40px_90px_rgba(0,0,0,0.6)] ring-4 ring-gold/40">
          <Image src={FOUNDER.photo ?? "/founder.webp"} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={413} height={531} sizes="360px" priority className="h-auto w-full rounded-[26px]" />
        </div>
      </Tilt3D>
      {chips.map((c, i) => <span key={c} aria-hidden className={`absolute hidden rounded-2xl bg-white px-3 py-2 text-[11.5px] font-bold text-ink shadow-[0_14px_34px_rgba(0,0,0,0.5)] sm:block ${i === 0 ? "-left-10 top-8 animate-float" : i === 1 ? "-right-9 top-1/2 animate-float-slow" : "-bottom-3 left-6 animate-float [animation-delay:1.5s]"}`}>{c}</span>)}
    </div>
  );
}

export function AboutPageV2() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: FOUNDER.name, jobTitle: "Founder", worksFor: { "@type": "Organization", name: BUSINESS.brand, url: `https://${BUSINESS.domain}` }, sameAs: [FOUNDER.linkedin], alumniOf: [{ "@type": "CollegeOrUniversity", name: "Symbiosis Institute of Business Management, Pune" }, { "@type": "CollegeOrUniversity", name: "Goa Engineering College" }] }).replace(/</g, "\\u003c") }} />
    <DarkPage
      eyebrow="About the founder"
      icon={<Sparkles className="size-3.5" aria-hidden />}
      lines={[{ text: "Hi, I'm" }, { text: "Samrudh.", accent: true }]}
      sub="MBA student at SIBM Pune, engineer by training, and a former student mentor who has taken 50+ mock interviews. The Converts Club is my own project, and I run it myself."
      actions={<>
        <Magnetic><Link href="/start" data-track="about_free_mock" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">Take a free mock</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></Link></Magnetic>
        <Magnetic strength={0.2}><ButtonLink href="/contact" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="about_contact">Write to me</ButtonLink></Magnetic>
        <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" data-track="founder_linkedin" className="inline-flex items-center gap-1.5 px-1 text-[13px] font-semibold text-dark-soft underline-offset-4 hover:text-surface hover:underline"><ExternalLink className="size-4" aria-hidden />LinkedIn</a>
      </>}
      scene={<FounderScene />}
      rail={[]}
    >
      <section aria-label="In numbers">
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {FOUNDER.stats.map((s, i) => {
            const n = parseInt(s.n.replace(/[^\d]/g, ""), 10);
            return <Reveal key={s.t} as="li" delay={i * 90} className="h-full"><div className="beam glass-dark relative h-full rounded-3xl p-5 text-center ring-1 ring-white/10 sm:p-6"><p className="bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[40px] font-extrabold leading-none text-transparent sm:text-[48px]"><Count value={n} suffix={s.n.includes("+") ? "+" : ""} /></p><p className="mt-3 text-[12.5px] leading-[1.5] text-dark-soft">{s.t}</p></div></Reveal>;
          })}
        </ul>
        <ul className="mt-6 flex flex-wrap justify-center gap-2.5">{FOUNDER.credentials.map((c) => <li key={c} className="rounded-full bg-gold/15 px-4 py-1.5 text-[12.5px] font-semibold text-gold ring-1 ring-gold/30">{c}</li>)}</ul>
      </section>

      <section aria-labelledby="letter" className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Quote className="size-10 text-gold" aria-hidden />
          <RevealWords id="letter" text="A mock should tell you *why* you lost marks." className="mt-3 font-display text-[32px] font-bold leading-[1.1] text-surface sm:text-[42px]" />
          <p className="mt-5 text-[14.5px] font-semibold text-dark-text">{FOUNDER.name}</p>
          <p className="text-[13px] text-dark-soft">{FOUNDER.role}</p>
        </div>
        <div className="flex flex-col gap-6">{FOUNDER.letter.map((t, i) => <Reveal key={t} delay={i * 70}><p className="text-[16.5px] leading-[1.85] text-dark-body">{t}</p></Reveal>)}</div>
      </section>

      <section aria-labelledby="doing">
        <Head eyebrow="What I do here" id="doing" title="Not a faceless company. *One person,* on the hook." center />
        <div className="grid gap-5 md:grid-cols-3">
          {FOUNDER.doing.map((d, i) => (
            <Reveal key={d.t} delay={i * 100} className="h-full"><Tilt3D className="h-full"><div className="glass-dark h-full rounded-3xl p-6 ring-1 ring-white/10"><span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><FxIconView name={d.icon} className="size-6" /></span><h3 className="mt-5 font-display text-[20px] font-bold leading-tight text-surface">{d.t}</h3><p className="mt-2 text-[14px] leading-[1.7] text-dark-soft">{d.b}</p></div></Tilt3D></Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="journey">
        <Head eyebrow="Background" id="journey" title="Where I *have been*" center />
        <div className="glass-dark mx-auto max-w-[820px] rounded-[32px] px-5 py-9 ring-1 ring-white/10 sm:px-10 sm:py-12">
          <DrawTimeline items={FOUNDER.timeline.map((t) => ({ when: t.when, what: t.what, more: t.more }))} />
          <p className="mt-10 text-[12.5px] text-dark-muted">From my <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" className="text-dark-soft underline">LinkedIn profile</a>.</p>
        </div>
      </section>

      <section aria-labelledby="promises">
        <Head eyebrow="Promises" id="promises" title="What you *can count on*" center />
        <ul className="mx-auto grid max-w-[900px] gap-4 sm:grid-cols-2">{FOUNDER.promises.map((t, i) => <Reveal key={t} as="li" delay={i * 80} className="h-full"><div className="glass-dark flex h-full items-start gap-3 rounded-2xl p-5 text-[15px] leading-[1.55] text-dark-text ring-1 ring-white/10"><span aria-hidden className="mt-[7px] size-2 flex-none rounded-full bg-gold shadow-[0_0_10px_rgba(227,179,90,0.9)]" />{t}</div></Reveal>)}</ul>
      </section>

      <Reveal>
        <section className="beam glass-dark relative overflow-hidden rounded-[32px] px-6 py-14 text-center ring-1 ring-white/10 sm:py-20">
          <span aria-hidden className="anim-aurora-a absolute left-1/2 top-0 -z-10 size-[460px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-oxblood/50 blur-[100px]" />
          <h2 className="mx-auto max-w-[18ch] font-display text-[34px] font-extrabold leading-[1.08] text-surface sm:text-[48px]">Try a full mock. Then tell me what you think.</h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-[16px] leading-[1.7] text-dark-body">It is free, it takes one email, and every reply to us reaches me.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4"><Magnetic><ButtonLink href="/start" variant="onDark" size="lg" className="min-h-[56px] rounded-2xl px-7 text-[15px]" data-track="about_cta_free">Take a free mock <ArrowRight className="size-4" aria-hidden /></ButtonLink></Magnetic><Magnetic strength={0.2}><ButtonLink href="/guidance" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/10 px-7 text-[15px] text-surface hover:bg-white/15 hover:text-surface" data-track="about_guidance">Book a call with me</ButtonLink></Magnetic></div>
        </section>
      </Reveal>
    </DarkPage>
    </>
  );
}

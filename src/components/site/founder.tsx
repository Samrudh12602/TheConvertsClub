import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Quote, Sparkles } from "lucide-react";
import { FxIconView, Marquee, RotatingWords, ScrollProgress, ScrollTimeline, Spot, Stat, TiltCard } from "@/components/site/fx";
import { BUSINESS } from "@/lib/business";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { FOUNDER } from "@/lib/founder";

function LinkedInLink({ className = "" }: { className?: string }) {
  return (
    <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 text-[13px] font-semibold text-oxblood ${className}`} data-track="founder_linkedin">
      <ExternalLink className="size-4" aria-hidden />See my LinkedIn
    </a>
  );
}

function Chips({ limit }: { limit?: number }) {
  if (FOUNDER.credentials.length === 0) return null;
  return <ul className="mt-3 flex flex-wrap gap-2">{FOUNDER.credentials.slice(0, limit).map((c) => <li key={c} className="rounded-full bg-gold-tint px-3 py-1 text-[12px] font-semibold text-gold-deep ring-1 ring-gold-line">{c}</li>)}</ul>;
}

/** The founder's note: a short letter in the first person, on the home page and on /start. */
export function FounderNote({ id = "founder", linkToAbout = true }: { id?: string; linkToAbout?: boolean }) {
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
      <div className="grid items-stretch gap-0 md:grid-cols-[300px_1fr]">
        <Reveal className="flex items-end justify-center bg-white px-6 pt-6 md:px-0 md:pt-0">
          <span className="relative block w-full max-w-[300px]">
            {FOUNDER.photo ? <Image src={FOUNDER.photo} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={413} height={531} sizes="300px" className="relative block h-auto w-full" /> : <span aria-hidden className="flex h-48 items-center justify-center font-display text-6xl font-bold text-gold">{FOUNDER.initials}</span>}
          </span>
        </Reveal>
        <Reveal delay={80} className="min-w-0 px-6 py-8 sm:px-10 sm:py-10">
          <p className="type-eyebrow text-oxblood">From the founder</p>
          <h2 id={id} className="type-display mt-2 text-ink">{FOUNDER.headline}</h2>
          <p className="mt-2 text-[13px] font-semibold text-ink-2">{FOUNDER.name} · {FOUNDER.role}</p>
          <Chips limit={4} />
          <div className="mt-4 flex max-w-[64ch] flex-col gap-3 text-[15px] leading-[1.7] text-ink-muted">
            {FOUNDER.letter.slice(0, 2).map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink href="/contact" variant="dark" data-track="founder_write">Write to me <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <LinkedInLink />
            {linkToAbout && <Link href="/about" className="text-[13px] font-semibold text-oxblood" data-track="founder_more">More about me</Link>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** The /about page: dark animated hero with the portrait, numbers that count up, the letter, what I do, a timeline that draws itself, and what you can count on. */
export function FounderPage() {
  return (
    <div className="mx-auto flex max-w-[1120px] flex-col gap-12 px-5 pb-6 pt-5 sm:gap-16">
      <ScrollProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: FOUNDER.name, jobTitle: "Founder", worksFor: { "@type": "Organization", name: BUSINESS.brand, url: `https://${BUSINESS.domain}` }, sameAs: [FOUNDER.linkedin], alumniOf: [{ "@type": "CollegeOrUniversity", name: "Symbiosis Institute of Business Management, Pune" }, { "@type": "CollegeOrUniversity", name: "Goa Engineering College" }] }).replace(/</g, "\\u003c") }} />

      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden rounded-[32px] bg-night text-surface shadow-pop ring-1 ring-white/10">
        <span aria-hidden className="absolute -left-24 -top-24 size-[420px] animate-glow rounded-full bg-oxblood/55 blur-3xl" />
        <span aria-hidden className="absolute -bottom-32 right-0 size-[380px] animate-glow rounded-full bg-gold/30 blur-3xl [animation-delay:2s]" />
        <span aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><Sparkles className="size-3.5" aria-hidden />About the founder</span>
            <h1 className="mt-5 animate-fade-up font-display text-[44px] font-extrabold leading-[1.02] tracking-tight [animation-delay:80ms] sm:text-[64px]">Hi, I&apos;m <span className="bg-gradient-to-r from-[#E3B35A] via-[#f3d28b] to-[#E3B35A] bg-clip-text text-transparent">Samrudh.</span></h1>
            <p className="mt-3 min-h-[2.4em] animate-fade-up font-display text-[22px] font-bold leading-[1.2] text-white/90 [animation-delay:160ms] sm:text-[30px]">I build <RotatingWords className="text-[#E3B35A]" words={["the exam screen you practise on.", "the analysis behind every mock.", "the calls I take myself."]} /></p>
            <p className="mt-4 max-w-[52ch] animate-fade-up text-[15.5px] leading-[1.7] text-white/75 [animation-delay:240ms]">MBA student at SIBM Pune, engineer by training, and a former student mentor who has taken 50+ mock interviews. The Converts Club is my own project, and I run it myself.</p>
            <div className="mt-7 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:320ms]">
              <Link href="/start" data-track="about_free_mock" className="group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 text-[14px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline shadow-glow transition-transform hover:-translate-y-0.5 hover:no-underline">
                <span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 animate-sheen bg-white/45" />
                <span className="relative">Take a free mock</span><ArrowRight className="relative size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/contact" data-track="about_contact" className="inline-flex min-h-12 items-center rounded-xl border border-white/25 bg-white/5 px-5 text-[14px] font-semibold text-white no-underline backdrop-blur transition-colors hover:bg-white/10 hover:no-underline">Write to me</Link>
              <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" data-track="founder_linkedin" className="inline-flex items-center gap-1.5 px-1 text-[13px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"><ExternalLink className="size-4" aria-hidden />LinkedIn</a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[340px] animate-fade-up [animation-delay:200ms]">
            <TiltCard className="rounded-[28px]">
              <div className="overflow-hidden rounded-[28px] bg-white p-2 shadow-pop ring-4 ring-gold/40">
                <Image src={FOUNDER.photo ?? "/founder.webp"} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={413} height={531} sizes="340px" priority className="h-auto w-full rounded-[22px]" />
              </div>
            </TiltCard>
            <span className="absolute -left-4 top-8 hidden animate-float rounded-2xl bg-white px-3 py-2 text-[11.5px] font-bold text-ink shadow-lift sm:block sm:-left-10"><span className="block text-[10px] font-semibold uppercase tracking-wide text-oxblood">MBA</span>SIBM Pune &apos;27</span>
            <span className="absolute -right-3 top-1/2 hidden animate-float-slow rounded-2xl bg-white px-3 py-2 text-[11.5px] font-bold text-ink shadow-lift sm:block sm:-right-9"><span className="block text-[10px] font-semibold uppercase tracking-wide text-oxblood">Engineer</span>BE · AI at IIT Ropar</span>
            <span className="absolute -bottom-3 left-6 hidden animate-float rounded-2xl bg-night px-3 py-2 text-[11.5px] font-bold text-surface shadow-lift ring-1 ring-gold/50 [animation-delay:1.5s] sm:block"><span className="block text-[10px] font-semibold uppercase tracking-wide text-gold">Mentor</span>50+ mock PIs</span>
          </div>
        </div>
      </section>

      {/* ───── Numbers ───── */}
      <section aria-label="In numbers" className="-mt-6 sm:-mt-10">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FOUNDER.stats.map((s, i) => {
            const n = parseInt(s.n.replace(/[^\d]/g, ""), 10);
            const suffix = s.n.includes("+") ? "+" : "";
            return (
              <Reveal key={s.t} as="li" delay={i * 90}>
                <Spot className="h-full rounded-2xl border border-line bg-card p-5 text-ink shadow-card"><Stat value={n} suffix={suffix} label={s.t} /></Spot>
              </Reveal>
            );
          })}
        </ul>
        <Marquee className="mt-6" items={[...FOUNDER.credentials]} />
      </section>

      {/* ───── The letter ───── */}
      <section aria-labelledby="letter" className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <Quote className="size-10 text-gold" aria-hidden />
          <h2 id="letter" className="mt-3 font-display text-[28px] font-bold leading-[1.15] text-ink sm:text-[36px]">A mock should tell you <span className="bg-gradient-to-r from-oxblood to-gold bg-clip-text text-transparent">why</span> you lost marks, not only what you scored.</h2>
          <p className="mt-4 text-[13.5px] font-semibold text-ink-2">{FOUNDER.name}</p>
          <p className="text-[12.5px] text-ink-muted">{FOUNDER.role}</p>
        </Reveal>
        <div className="flex flex-col gap-5">
          {FOUNDER.letter.map((t, i) => <Reveal key={t} delay={i * 70}><p className="text-[16px] leading-[1.8] text-ink-muted first-letter:font-display first-letter:text-[1.15em] first-letter:font-bold first-letter:text-ink">{t}</p></Reveal>)}
        </div>
      </section>

      {/* ───── What I do here ───── */}
      <section aria-labelledby="doing">
        <Reveal className="mb-6 max-w-[620px]"><p className="type-eyebrow text-oxblood">What I do here</p><h2 id="doing" className="type-display mt-3 text-ink">Not a faceless company. One person, on the hook.</h2></Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {FOUNDER.doing.map((d, i) => (
            <Reveal key={d.t} delay={i * 100} className="h-full">
              <Spot className="h-full rounded-3xl border border-line bg-card p-6 shadow-card">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><FxIconView name={d.icon} className="size-5" /></span>
                <h3 className="mt-4 font-display text-[19px] font-bold leading-tight text-ink">{d.t}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.7] text-ink-muted">{d.b}</p>
              </Spot>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───── Where I have been ───── */}
      <section aria-labelledby="journey" className="rounded-[32px] border border-line bg-card px-6 py-10 shadow-card sm:px-12 sm:py-14">
        <Reveal className="mb-9 max-w-[620px]"><p className="type-eyebrow text-oxblood">Background</p><h2 id="journey" className="type-display mt-3 text-ink">Where I have been</h2></Reveal>
        <ScrollTimeline items={FOUNDER.timeline.map((t) => ({ icon: t.icon, label: t.when, title: t.what, body: t.more }))} />
        <p className="mt-9 text-[12.5px] text-ink-faint">From my <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" className="underline">LinkedIn profile</a>.</p>
      </section>

      {/* ───── What you can count on ───── */}
      <section aria-labelledby="promises" className="relative overflow-hidden rounded-[32px] bg-night px-6 py-10 text-surface shadow-pop ring-1 ring-white/10 sm:px-12 sm:py-12">
        <span aria-hidden className="absolute -right-16 -top-16 size-64 animate-glow rounded-full bg-gold/25 blur-3xl" />
        <h2 id="promises" className="relative font-display text-[26px] font-bold sm:text-[32px]">What you can count on</h2>
        <ul className="relative mt-6 grid gap-3 sm:grid-cols-2">
          {FOUNDER.promises.map((t, i) => <Reveal key={t} as="li" delay={i * 80} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-4 text-[14.5px] leading-[1.55] text-dark-text ring-1 ring-white/10"><span className="mt-0.5 flex size-6 flex-none items-center justify-center rounded-full bg-gold text-night"><Check className="size-3.5" aria-hidden /></span>{t}</Reveal>)}
        </ul>
      </section>

      {/* ───── Final call ───── */}
      <Reveal>
        <section className="relative overflow-hidden rounded-[32px] border border-gold-line bg-gradient-to-br from-gold-tint via-white to-oxblood-tint px-6 py-12 text-center shadow-lift sm:px-12">
          <h2 className="mx-auto max-w-[18ch] font-display text-[32px] font-extrabold leading-[1.08] text-ink sm:text-[44px]">Try a full mock. Then tell me what you think.</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-[15px] leading-[1.7] text-ink-muted">It is free, it takes one email, and every reply to us reaches me.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/start" size="lg" className="px-7" data-track="about_cta_free">Take a free mock <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <ButtonLink href="/guidance" variant="secondary" size="lg" data-track="about_guidance">Book a call with me</ButtonLink>
          </div>
        </section>
      </Reveal>
    </div>
  );
}

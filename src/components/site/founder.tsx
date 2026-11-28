import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { FOUNDER } from "@/lib/founder";

function Portrait({ w, h }: { w: number; h: number }) {
  const frame = "relative flex-none overflow-hidden rounded-3xl bg-gradient-to-b from-[#7A1F2B] via-[#5E1620] to-[#3b0e15] shadow-lift ring-1 ring-black/10";
  if (FOUNDER.photo) {
    return (
      <span className={frame} style={{ width: w, height: h }}>
        <span aria-hidden className="absolute -right-6 -top-6 size-28 rounded-full bg-gold/35 blur-2xl" />
        <Image src={FOUNDER.photo} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={720} height={840} sizes={`${w}px`} priority className="relative size-full object-cover object-top" />
      </span>
    );
  }
  return <span aria-hidden className={`${frame} flex items-center justify-center font-display font-bold text-gold`} style={{ width: w, height: h, fontSize: w / 3 }}>{FOUNDER.initials}</span>;
}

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
        <Reveal className="flex items-end justify-center bg-gradient-to-b from-[#7A1F2B] via-[#5E1620] to-[#3b0e15] px-6 pt-8 md:px-0 md:pt-0">
          <span className="relative block w-full max-w-[300px]">
            <span aria-hidden className="absolute -right-8 top-6 size-40 rounded-full bg-gold/30 blur-3xl" />
            {FOUNDER.photo ? <Image src={FOUNDER.photo} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={720} height={840} sizes="300px" className="relative block h-auto w-full" /> : <span aria-hidden className="flex h-48 items-center justify-center font-display text-6xl font-bold text-gold">{FOUNDER.initials}</span>}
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

/** The /about page: the same person in full, where I have been, and what we stand for in four lines. */
export function FounderPage() {
  return (
    <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-5 pb-6 pt-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: FOUNDER.name, jobTitle: "Founder", worksFor: { "@type": "Organization", name: BUSINESS.brand, url: `https://${BUSINESS.domain}` }, sameAs: [FOUNDER.linkedin], alumniOf: [{ "@type": "CollegeOrUniversity", name: "Symbiosis Institute of Business Management, Pune" }, { "@type": "CollegeOrUniversity", name: "Goa Engineering College" }] }).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden rounded-3xl border border-line bg-hero shadow-lift">
        <span aria-hidden className="absolute -right-20 -top-16 size-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 px-6 py-10 sm:flex-row sm:items-center sm:gap-10 sm:px-10 sm:py-12">
          <Portrait w={240} h={280} />
          <div className="text-center sm:text-left">
            <p className="type-eyebrow text-oxblood">About</p>
            <h1 className="type-display mt-2 text-ink sm:text-[42px] sm:leading-[1.05]">{FOUNDER.headline}</h1>
            <p className="mt-2 text-[14px] font-semibold text-ink-2">{FOUNDER.name} · {FOUNDER.role}</p>
            <div className="flex justify-center sm:justify-start"><Chips /></div>
            <div className="mt-4"><LinkedInLink /></div>
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-line bg-card px-6 py-8 shadow-card sm:px-10">
        <div className="flex max-w-[64ch] flex-col gap-4 text-[15.5px] leading-[1.75] text-ink-muted">
          {FOUNDER.letter.map((t) => <p key={t}>{t}</p>)}
        </div>
        <p className="mt-5 font-display text-[18px] font-bold text-ink">{FOUNDER.name}</p>
      </section>
      <section aria-labelledby="journey" className="rounded-3xl border border-line bg-card px-6 py-8 shadow-card sm:px-10">
        <p className="type-eyebrow text-oxblood">Background</p>
        <h2 id="journey" className="type-display mt-2 text-ink">Where I have been</h2>
        <ol className="mt-6 flex flex-col gap-5 border-l-2 border-gold/50 pl-5">
          {FOUNDER.timeline.map((t) => (
            <li key={t.what} className="relative">
              <span aria-hidden className="absolute -left-[27px] top-1.5 size-3 rounded-full bg-gold ring-4 ring-card" />
              <p className="type-label text-ink-faint">{t.when}</p>
              <p className="mt-0.5 text-[15px] font-bold leading-snug text-ink">{t.what}</p>
              {t.more && <p className="mt-1 max-w-[62ch] text-[13.5px] leading-[1.65] text-ink-muted">{t.more}</p>}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[12.5px] text-ink-faint">From my <a href={FOUNDER.linkedin} target="_blank" rel="noopener noreferrer" className="underline">LinkedIn profile</a>.</p>
      </section>
      <section aria-labelledby="promises" className="rounded-3xl bg-night px-6 py-8 text-surface shadow-pop ring-1 ring-white/10 sm:px-10">
        <h2 id="promises" className="font-display text-[22px] font-bold">What you can count on</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {FOUNDER.promises.map((t) => <li key={t} className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-dark-text"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}
        </ul>
      </section>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/start" size="lg" className="px-6" data-track="about_free_mock">Take a free mock <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        <ButtonLink href="/guidance" variant="secondary" size="lg" data-track="about_guidance">Book a call with me</ButtonLink>
        <ButtonLink href="/contact" variant="secondary" size="lg" data-track="about_contact">Write to me</ButtonLink>
      </div>
    </div>
  );
}

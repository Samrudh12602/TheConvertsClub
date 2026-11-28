import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { FOUNDER } from "@/lib/founder";

function Portrait({ size }: { size: number }) {
  if (FOUNDER.photo) return <Image src={FOUNDER.photo} alt={FOUNDER.name} width={size} height={size} className="flex-none rounded-2xl object-cover shadow-lift ring-1 ring-line" style={{ width: size, height: size }} />;
  return (
    <span aria-hidden className="flex flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-oxblood via-[#7A1F2B] to-night font-display font-bold text-gold shadow-lift ring-1 ring-white/10" style={{ width: size, height: size, fontSize: size / 3 }}>{FOUNDER.initials}</span>
  );
}

function Chips() {
  if (FOUNDER.credentials.length === 0) return null;
  return <ul className="mt-3 flex flex-wrap gap-2">{FOUNDER.credentials.map((c) => <li key={c} className="rounded-full bg-gold-tint px-3 py-1 text-[12px] font-semibold text-gold-deep ring-1 ring-gold-line">{c}</li>)}</ul>;
}

/** The founder's note: a short letter in the first person, on the home page and on /start. */
export function FounderNote({ id = "founder", linkToAbout = true }: { id?: string; linkToAbout?: boolean }) {
  return (
    <section aria-labelledby={id} className="rounded-3xl border border-line bg-card px-6 py-8 shadow-card sm:px-10 sm:py-10">
      <div className="grid items-start gap-6 sm:grid-cols-[auto_1fr] sm:gap-8">
        <Reveal className="flex items-center gap-4 sm:flex-col sm:items-start">
          <Portrait size={96} />
          <div className="sm:mt-1"><p className="font-display text-[17px] font-bold leading-tight text-ink">{FOUNDER.name}</p><p className="mt-0.5 text-[12.5px] text-ink-muted">{FOUNDER.role}</p></div>
        </Reveal>
        <Reveal delay={80} className="min-w-0">
          <p className="type-eyebrow text-oxblood">From the founder</p>
          <h2 id={id} className="type-display mt-2 text-ink">{FOUNDER.headline}</h2>
          <Chips />
          <div className="mt-4 flex max-w-[64ch] flex-col gap-3 text-[15px] leading-[1.7] text-ink-muted">
            {FOUNDER.letter.map((t) => <p key={t}>{t}</p>)}
            {FOUNDER.story.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href="/contact" variant="dark" data-track="founder_write">Write to me <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            {linkToAbout && <Link href="/about" className="text-[13px] font-semibold text-oxblood" data-track="founder_more">More about me and how this works</Link>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** The /about page: the same person, plus what we stand for in four lines. */
export function FounderPage() {
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-5 pb-6 pt-5">
      <section className="relative overflow-hidden rounded-3xl border border-line bg-hero px-6 py-10 shadow-lift sm:px-10 sm:py-14">
        <span aria-hidden className="absolute -right-20 -top-16 size-72 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
          <Portrait size={140} />
          <div>
            <p className="type-eyebrow text-oxblood">About</p>
            <h1 className="type-display mt-2 text-ink sm:text-[42px] sm:leading-[1.05]">{FOUNDER.headline}</h1>
            <p className="mt-2 text-[14px] font-semibold text-ink-2">{FOUNDER.name} · {FOUNDER.role}</p>
            <Chips />
          </div>
        </div>
      </section>
      <section className="rounded-3xl border border-line bg-card px-6 py-8 shadow-card sm:px-10">
        <div className="flex max-w-[64ch] flex-col gap-4 text-[15.5px] leading-[1.75] text-ink-muted">
          {FOUNDER.letter.map((t) => <p key={t}>{t}</p>)}
          {FOUNDER.story.map((t) => <p key={t}>{t}</p>)}
        </div>
        <p className="mt-5 font-display text-[18px] font-bold text-ink">{FOUNDER.name}</p>
      </section>
      <section aria-labelledby="promises" className="rounded-3xl bg-night px-6 py-8 text-surface shadow-pop ring-1 ring-white/10 sm:px-10">
        <h2 id="promises" className="font-display text-[22px] font-bold">What you can count on</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {FOUNDER.promises.map((t) => <li key={t} className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-dark-text"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}
        </ul>
      </section>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/start" size="lg" className="px-6" data-track="about_free_mock">Take a free mock <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        <ButtonLink href="/contact" variant="secondary" size="lg" data-track="about_contact">Write to me</ButtonLink>
      </div>
    </div>
  );
}

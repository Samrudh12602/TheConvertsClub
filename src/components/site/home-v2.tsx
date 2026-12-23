import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, BarChart3, Check, Compass, FileText, Gauge, Layers, MonitorPlay, PhoneCall, ShieldCheck, Target, TrendingDown, Users, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { buyHref } from "@/components/site/price";
import { InstituteLogo, byLiveOrder } from "@/components/site/institute-logo";
import { BigPacksGrid } from "@/components/site/big-packs";
import { BUNDLE_COUNT, CAT_ON, CAT_SERIES_TOTAL, CAT_XAT_COUNT, EXAMS_LABEL, SNAP_ON, SNAP_SERIES_COUNT, SNAP_XAT_COUNT, TRIPLE_COUNT, XAT_FACTS, XAT_SERIES_TOTAL } from "@/lib/cat";
import type { Institute } from "@/lib/interview-prep";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import { Journey, type JourneyStep } from "@/components/fx/journey";
import { Tilt3D } from "@/components/fx/tilt3d";
import { TryMock } from "@/components/fx/try-mock";
import { AnalysisDash } from "@/components/fx/analysis-dash";
import { Magnetic } from "@/components/fx/magnetic";
import { Carousel3D, type Opt } from "@/components/fx/carousel3d";
import { Cube, Drift } from "@/components/fx/bits";
import { RevealWords } from "@/components/fx/reveal-words";
import { Spot } from "@/components/site/fx";
import { FOUNDER } from "@/lib/founder";
import { BUSINESS } from "@/lib/business";

export interface HomeData {
  snapFive: CatalogProduct | null; snapTen: CatalogProduct | null;
  /** Where the free test mocks lead: the student's mocks if signed in, otherwise a free sign-up. */
  freeHref: string;
  catPack: CatalogProduct | null; bundle: CatalogProduct | null; triple: CatalogProduct | null;
  xatPack: CatalogProduct | null; snapXat: CatalogProduct | null; catXat: CatalogProduct | null;
  guidance: CatalogProduct | null; strategy: CatalogProduct | null;
  live: { snap: number; cat: number; xat: number };
  /** True while interview prep is still shown as "coming soon". */
  soon: boolean;
  /** The institute-round packs, each with its live product (null when not on sale). */
  institutes: { inst: Institute; p: CatalogProduct | null }[];
  /** The big multi-session packs (six rounds, Call Convert, ...) and each one's "you save" line. */
  bigPacks: CatalogProduct[];
  bigNotes: Record<string, string | null>;
  mockPi: CatalogProduct | null; starter: CatalogProduct | null; panel: CatalogProduct | null; gd: CatalogProduct | null;
}
const rs = (p: CatalogProduct | null) => (p ? formatPaise(priceView(p).payablePaise) : "");
const was = (p: CatalogProduct | null) => (p?.mrpPaise ? formatPaise(p.mrpPaise) : null);

/** 1. The pinned, scroll-driven journey: plan, prepare for the interview, practise the exam, analyse. Guidance and interview prep lead; mocks come last. */
export function HomeJourney({ d }: { d: HomeData }) {
  const steps: JourneyStep[] = [
    { n: "01", kicker: "Plan", title: "Talk to someone who has done it.", body: "One-to-one on Zoom with a person from our team who has been through admissions.", points: ["Where you stand, honestly read", "Which rounds to prepare for, and in what order", "A clear next step, in 30 or 45 minutes"], visual: "call", href: "/guidance", cta: d.guidance ? `Book a guidance call · ${rs(d.guidance)}` : "Book a guidance call", track: "home_journey_call" },
    d.soon
      ? { n: "02", kicker: "Prepare", title: "Then the interview.", body: "Group discussion and personal interview practice, for the last gate before the offer letter.", points: ["Mock interviews with people who converted", "Written feedback you can act on"], visual: "locked", soon: true }
      : { n: "02", kicker: "Prepare", title: "Rehearse the round you were called to.", body: "Mock PIs, group discussions, WAT and SOP reviews, with packs for GIM's Achievers Round, GLIM and SPJIMR.", points: ["Packs for freshers, work-ex, PI, GD and panels", "Priced low, in the open, from ₹349", "Written feedback within 24 hours"], visual: "rounds", href: "/packages", cta: "See interview prep", track: "home_journey_prep" },
    { n: "03", kicker: "Practise", title: "Sit the exam before the exam.", body: `Mocks that behave like the real ${EXAMS_LABEL}: the same screen, the same clock, the same marking.`, points: ["Section tabs, question palette and review flags", "A server-kept clock that keeps counting if you refresh", "Negative marking, exactly as the real exam applies it"], visual: "exam", href: d.freeHref, cta: "Take a free test mock", track: "home_journey_mock" },
    { n: "04", kicker: "Analyse", title: "Not just a score. A list of what to fix.", body: "The moment you submit you see where every mark went, sorted so you know what to work on first.", points: ["Section-wise and topic-wise strength", "Careless, concept gap, too slow or never reached", "A worked solution for every question, and a detailed PDF"], visual: "analysis" },
  ];
  return <Journey steps={steps} />;
}

/** 1b. Try it right here: three questions, the real marking, a mini analysis. */
export function HomeTry({ d }: { d: HomeData }) {
  return (
    <section id="try" aria-labelledby="try-title" className="relative isolate scroll-mt-16 overflow-hidden bg-night px-5 py-16 text-surface sm:py-24">
      <span aria-hidden className="anim-aurora-b absolute -right-24 top-0 -z-10 size-[460px] rounded-full bg-oxblood/45 blur-[110px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10 opacity-50" />
      <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal>
          <p className="type-eyebrow text-gold">Try it now · no sign-up</p>
          <RevealWords id="try-title" text="Feel the *screen* before you commit." className="mt-4 font-display text-[34px] font-bold leading-[1.08] tracking-[-0.01em] sm:text-[46px]" />
          <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-dark-body">Three warm-up questions with the real marking: +1 for right, −0.25 for wrong, nothing for a skip. Skipping is a decision, not a failure. Answer, and see the kind of analysis every mock gives you.</p>
          <p className="mt-5 text-[12.5px] leading-[1.6] text-dark-muted">Written for this page, not from any paper. The real thing is full-length: a whole exam, on the real screen.</p>
        </Reveal>
        <Reveal delay={120}><TryMock freeHref={d.freeHref} /></Reveal>
      </div>
    </section>
  );
}

/** The heading block every section opens with: a gold eyebrow, a heading whose words rise in, and a line under it. */
export function Head({ eyebrow, id, title, body, center }: { eyebrow: string; id: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={clsx("mb-10 max-w-[680px]", center && "mx-auto text-center")}>
      <Reveal><p className="type-eyebrow text-gold">{eyebrow}</p></Reveal>
      <RevealWords id={id} text={title} className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[48px]" />
      {body && <Reveal delay={150}><p className="mt-4 text-[16px] leading-[1.7] text-dark-body">{body}</p></Reveal>}
    </div>
  );
}

/** 2. Why it is worth trusting: four things that are true of every mock and call. */
export function HomeProof() {
  const items = [
    [Users, "Real people", "Guidance and mock interviews from people on our team who have been through admissions."],
    [FileText, "Written feedback in 24 hours", "After every interview session: what worked, what did not and what to fix next."],
    [ShieldCheck, "Prices in the open", "No subscriptions, no auto-renewal, and every package priced below buying its sessions one by one."],
    [MonitorPlay, "The real exam screen", "For XAT: section tabs, palette, review flags, negative marking and a server-kept clock."],
  ] as const;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="What you get">
      {items.map(([Icon, t, b], i) => (
        <Reveal key={t} as="li" delay={i * 80} className="h-full">
          <Tilt3D className="h-full">
            <Spot className="glass-dark relative h-full overflow-hidden rounded-3xl p-6 ring-1 ring-white/10">
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><Icon className="size-6" aria-hidden /><span aria-hidden className="anim-pulse-soft absolute inset-0 rounded-2xl ring-1 ring-gold/40" /></span>
              <h3 className="mt-5 font-display text-[19px] font-bold text-surface">{t}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-dark-soft">{b}</p>
            </Spot>
          </Tilt3D>
        </Reveal>
      ))}
    </ul>
  );
}

const ACCENT = {
  gold: { beam: "", text: "text-gold", glow: "bg-gold/25", pill: "bg-gold/15 text-gold", tick: "text-gold" },
  teal: { beam: "beam-teal", text: "text-teal-line", glow: "bg-teal/30", pill: "bg-teal/20 text-teal-line", tick: "text-teal-line" },
  rose: { beam: "beam-rose", text: "text-blush", glow: "bg-oxblood/45", pill: "bg-oxblood/30 text-blush", tick: "text-blush" },
} as const;

/** One exam on sale: a dark glass card with a light running round its edge. */
function ExamCard({ accent, name, live, meta, bullets, price, was: wasPrice, per, primary, freeHref, track }: { accent: keyof typeof ACCENT; name: string; live: string; meta: string; bullets: string[]; price: string; was: string | null; per: string; primary: { href: string; label: string; track: string }; freeHref: string; track: string }) {
  const c = ACCENT[accent];
  return (
    <article className={clsx("beam glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 ring-white/10", c.beam)}>
      <span aria-hidden className={clsx("absolute -right-14 -top-14 size-52 rounded-full blur-3xl", c.glow)} />
      <span aria-hidden className="absolute -bottom-5 right-2 font-display text-[92px] font-extrabold leading-none text-white/[0.04]">{name.split(" ")[0]}</span>
      <div className="relative flex items-center justify-between"><span className="font-display text-[28px] font-bold text-surface">{name}</span><span className={clsx("rounded-full px-2.5 py-1 text-[11px] font-semibold", c.pill)}>{live}</span></div>
      <p className="relative mt-1 text-[13px] text-dark-soft">{meta}</p>
      <ul className="relative mt-5 flex flex-1 flex-col gap-3 text-[13.5px] leading-[1.55] text-dark-text">
        {bullets.map((t) => <li key={t} className="flex items-start gap-2.5"><Check className={clsx("mt-0.5 size-4 flex-none", c.tick)} aria-hidden />{t}</li>)}
      </ul>
      <div className="relative mt-7">
        <p className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[40px] font-extrabold leading-none text-transparent">{price} {wasPrice && <s className="ml-1 text-[15px] font-medium text-dark-muted [-webkit-text-fill-color:currentColor]">{wasPrice}</s>}</p>
        <p className={clsx("mt-1.5 text-[12.5px] font-medium", c.text)}>{per}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href={primary.href} variant="onDark" data-track={primary.track}>{primary.label} <ArrowRight className="size-4" /></ButtonLink><Link href={freeHref} className={clsx("text-[13px] font-semibold underline-offset-2 hover:underline", c.text)} data-track={track}>Free test mock</Link></div>
      </div>
    </article>
  );
}

/** 3. Practice: each exam on sale side by side (CAT only when CAT_ON), then the bundles. */
export function HomePractice({ d }: { d: HomeData }) {
  return (
    <section id="practice" aria-labelledby="practice-title" className="relative scroll-mt-24">
      <Cube size={84} className="-right-2 -top-10 hidden lg:block" speed={0.05} />
      <Cube size={56} className="-left-10 bottom-24 hidden xl:block" speed={0.09} />
      <Head eyebrow="Step 3 · Practise" id="practice-title" title="Sitting XAT? *Practise on the real screen.*" body="Each mock ends with the analysis that tells you what to fix before the next one." />
      <div className={clsx("grid gap-5", [CAT_ON, SNAP_ON].filter(Boolean).length === 2 ? "lg:grid-cols-3" : [CAT_ON, SNAP_ON].filter(Boolean).length === 1 ? "md:grid-cols-2" : "mx-auto max-w-[620px]")}>
        {CAT_ON && <Reveal className="h-full"><Tilt3D className="h-full"><ExamCard accent="rose" name="CAT 2026" live={`${d.live.cat} of ${CAT_SERIES_TOTAL} live`} meta="68 questions · 120 minutes · 204 marks" bullets={["Three sections of 40 minutes (VARC, DILR, QA) that switch by themselves", "MCQs and type-in answers: +3, −1 for a wrong MCQ, no negative on type-in", "Analysis by section and topic, and a worked solution for all 68 questions"]} price={rs(d.catPack)} was={was(d.catPack)} per={`${CAT_SERIES_TOTAL} CAT mocks${d.catPack ? ` · ${formatPaise(Math.round(priceView(d.catPack).payablePaise / CAT_SERIES_TOTAL))} a mock` : ""}`} primary={{ href: "/cat-mocks", label: "See the CAT mocks", track: "home_cat_open" }} freeHref={d.freeHref} track="home_cat_free" /></Tilt3D></Reveal>}
        {SNAP_ON && <Reveal delay={80} className="h-full"><Tilt3D className="h-full"><ExamCard accent="teal" name="SNAP 2026" live={`${d.live.snap} of ${SNAP_SERIES_COUNT} live`} meta="60 questions · 60 minutes · 4 sections" bullets={["The real SNAP screen: question palette, review flags and a countdown on a server clock", "+1 for a right answer, −0.25 for a wrong one, nothing for a skip", "The same analysis and worked solutions, and a PDF to revise from"]} price={rs(d.snapFive)} was={was(d.snapFive)} per={`5 SNAP mocks${d.snapFive ? ` · ${formatPaise(Math.round(priceView(d.snapFive).payablePaise / 5))} a mock` : ""} · 10 for ${rs(d.snapTen)}`} primary={{ href: "/mocks", label: "See the SNAP mocks", track: "home_snap_open" }} freeHref={d.freeHref} track="home_snap_free" /></Tilt3D></Reveal>}
        <Reveal delay={160} className="h-full"><Tilt3D className="h-full"><ExamCard accent="gold" name="XAT 2027" live={`${d.live.xat} of ${XAT_SERIES_TOTAL} live`} meta={`${XAT_FACTS.questions} questions · 3 hours · with Decision Making`} bullets={["Part 1 on one 170-minute clock: Verbal & Logical Reasoning, Decision Making, Quant & DI", "+1, −0.25, and the real rule on blanks. General Knowledge is optional in a mock", "Analysis by section and topic, and a worked solution for all 95 questions"]} price={rs(d.xatPack)} was={was(d.xatPack)} per={`${XAT_SERIES_TOTAL} XAT mocks${d.xatPack ? ` · ${formatPaise(Math.round(priceView(d.xatPack).payablePaise / XAT_SERIES_TOTAL))} a mock` : ""}`} primary={{ href: "/xat-mocks", label: "See the XAT mocks", track: "home_xat_open" }} freeHref={d.freeHref} track="home_xat_free" /></Tilt3D></Reveal>
      </div>

      {(SNAP_ON || CAT_ON) && (
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {CAT_ON && d.triple && (
          <Reveal className="h-full">
            <div className="beam glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 ring-gold/40">
              <span aria-hidden className="absolute -right-12 -top-12 size-44 rounded-full bg-gold/25 blur-3xl" />
              <div className="relative flex flex-wrap items-start justify-between gap-3"><div><p className="type-eyebrow text-gold">Best value</p><h3 className="mt-1 font-display text-[22px] font-bold leading-tight text-surface">SNAP + CAT + XAT · {TRIPLE_COUNT} mocks</h3><p className="mt-1 text-[12.5px] leading-[1.55] text-dark-soft">SNAP {SNAP_SERIES_COUNT}, CAT {CAT_SERIES_TOTAL} and XAT {XAT_SERIES_TOTAL}. Every exam you might sit, on the real screen, for the lowest price per mock.</p></div><p className="tnum font-display text-[34px] font-bold leading-none text-surface">{rs(d.triple)}</p></div>
              <ul className="relative mt-5 grid grid-cols-3 gap-2.5">
                {([["SNAP", SNAP_SERIES_COUNT, "60 questions"], ["CAT", CAT_SERIES_TOTAL, "68 questions"], ["XAT", XAT_SERIES_TOTAL, "95 questions"]] as const).map(([e, n, q]) => <li key={e} className="rounded-2xl bg-white/[0.07] px-3 py-3 text-center ring-1 ring-white/10"><p className="tnum font-display text-[26px] font-bold leading-none text-gold">{n}</p><p className="mt-1.5 text-[13px] font-semibold text-surface">{e} mocks</p><p className="mt-0.5 text-[11px] text-dark-muted">{q} each</p></li>)}
              </ul>
              <div className="relative mt-auto flex flex-wrap items-center justify-between gap-3 pt-4"><p className="text-[12px] text-dark-soft">{was(d.triple) ? <><s>{was(d.triple)}</s> if bought separately · </> : null}{formatPaise(Math.round(priceView(d.triple).payablePaise / TRIPLE_COUNT))} a mock</p><ButtonLink href={buyHref(d.triple)} variant="onDark" data-track="home_triple">Buy all three <ArrowRight className="size-4" /></ButtonLink></div>
            </div>
          </Reveal>
        )}
        <Reveal delay={80} className={clsx("h-full", !(CAT_ON && d.triple) && "md:col-span-2")}>
          <div className="beam glass-dark relative h-full overflow-hidden rounded-3xl p-6 ring-1 ring-white/10">
            <span aria-hidden className="absolute -left-10 -top-10 size-40 rounded-full bg-oxblood/40 blur-3xl" />
            <div className="relative flex items-start gap-3"><span className="flex size-11 flex-none items-center justify-center rounded-2xl bg-gold text-[#16130F] shadow-glow"><Layers className="size-5" aria-hidden /></span><div><h3 className="font-display text-[21px] font-bold leading-tight text-surface">Sitting two exams?</h3><p className="mt-1 text-[13px] leading-[1.55] text-dark-soft">Pair them and pay less per mock.</p></div></div>
            <ul className="relative mt-5 flex flex-col gap-3">
              {([[CAT_ON ? d.bundle : null, "SNAP + CAT", BUNDLE_COUNT, "home_bundle"], [d.snapXat, "SNAP + XAT", SNAP_XAT_COUNT, "home_snap_xat"], [CAT_ON ? d.catXat : null, "CAT + XAT", CAT_XAT_COUNT, "home_cat_xat"]] as const).filter(([p]) => p).map(([p, name, n, track]) => (
                <li key={name} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/[0.06] px-4 py-3.5 ring-1 ring-white/10">
                  <div><p className="text-[15px] font-bold text-surface">{name} · {n} mocks</p><p className="text-[12.5px] text-dark-soft"><span className="tnum font-semibold text-gold">{rs(p)}</span>{was(p) ? <> <s>{was(p)}</s></> : null} · {formatPaise(Math.round(priceView(p!).payablePaise / n))} a mock</p></div>
                  <ButtonLink href={buyHref(p!)} variant="onDark" size="sm" data-track={track}>Buy <ArrowRight className="size-4" /></ButtonLink>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
      )}
    </section>
  );
}

/** The founder's letter, on the dark page: a tilting portrait with a glow, the short version of the letter, and ways to reach out. */
export function HomeFounder() {
  return (
    <section id="founder" aria-labelledby="founder-title" className="relative scroll-mt-24">
      <Drift className="-left-24 top-10 size-[420px] rounded-full bg-oxblood/30 blur-[110px]" speed={0.08} />
      <div className="beam glass-dark relative grid items-center gap-8 overflow-hidden rounded-[32px] p-6 ring-1 ring-white/10 sm:p-10 md:grid-cols-[300px_1fr] md:gap-12">
        <Reveal className="mx-auto w-full max-w-[300px]">
          <Tilt3D>
            <div className="relative">
              <span aria-hidden className="anim-spin-slow absolute -inset-5 rounded-[36px] border border-dashed border-gold/40" />
              <span aria-hidden className="absolute inset-0 -z-10 translate-y-6 scale-90 rounded-full bg-gold/30 blur-3xl" />
              <div className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/20">
                {FOUNDER.photo ? <Image src={FOUNDER.photo} alt={`${FOUNDER.name}, founder of ${BUSINESS.brand}`} width={413} height={531} sizes="300px" className="block h-auto w-full" /> : <span aria-hidden className="flex h-64 items-center justify-center font-display text-7xl font-bold text-gold">{FOUNDER.initials}</span>}
              </div>
            </div>
          </Tilt3D>
        </Reveal>
        <Reveal delay={100} className="min-w-0">
          <p className="type-eyebrow text-gold">From the founder</p>
          <h2 id="founder-title" className="mt-3 font-display text-[30px] font-bold leading-[1.1] text-surface sm:text-[40px]">{FOUNDER.headline}</h2>
          <p className="mt-2 text-[13.5px] font-semibold text-dark-soft">{FOUNDER.role}</p>
          <ul className="mt-4 flex flex-wrap gap-2">{FOUNDER.credentials.slice(0, 4).map((c) => <li key={c} className="rounded-full bg-gold/15 px-3 py-1 text-[12px] font-semibold text-gold ring-1 ring-gold/30">{c}</li>)}</ul>
          <div className="mt-5 flex max-w-[64ch] flex-col gap-3 text-[15px] leading-[1.7] text-dark-body">{FOUNDER.letter.slice(0, 2).map((t) => <p key={t}>{t}</p>)}</div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <ButtonLink href="/contact" variant="onDark" data-track="founder_write">Write to me <ArrowRight className="size-4" aria-hidden /></ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** 4. What every mock gives back, shown rather than told. */
export function HomeAnalysis() {
  const items = [[Gauge, "Score, accuracy and attempt rate"], [BarChart3, "Section-wise and topic-wise results"], [TrendingDown, "What went wrong: careless, concept gap, time lost, never reached"], [FileText, "A worked solution for every question, and a detailed PDF"]] as const;
  return (
    <section id="analysis" aria-labelledby="analysis-title" className="relative grid scroll-mt-24 items-center gap-12 lg:grid-cols-2">
      <Cube size={64} className="left-[36%] -top-12 hidden lg:block" speed={0.07} />
      <div>
        <Reveal><p className="type-eyebrow text-gold">After every mock</p></Reveal>
        <RevealWords id="analysis-title" text="Not just a score. A list of *what to fix.*" className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[48px]" />
        <Reveal delay={150}><p className="mt-4 max-w-[50ch] text-[16px] leading-[1.7] text-dark-body">A mock is only worth the time you spend learning from it. The moment you submit you see exactly where your marks went, so the next mock starts from a better place.</p></Reveal>
        <ul className="mt-7 flex flex-col gap-3.5">{items.map(([Icon, t], i) => <Reveal key={t} as="li" delay={200 + i * 90} className="flex items-start gap-3.5 text-[14.5px] leading-[1.55] text-dark-text"><span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-xl bg-gold/15 text-gold ring-1 ring-gold/30"><Icon className="size-4" aria-hidden /></span>{t}</Reveal>)}</ul>
      </div>
      <Reveal delay={120} className="relative">
        <span aria-hidden className="absolute inset-x-6 -inset-y-6 -z-10 rounded-full bg-gradient-to-br from-oxblood/50 to-gold/30 blur-[90px]" />
        <span aria-hidden className="animate-float absolute -left-3 top-10 z-10 hidden rounded-full bg-teal px-3.5 py-2 font-display text-[14px] font-extrabold text-white shadow-[0_12px_30px_rgba(23,102,95,0.5)] sm:block">+1</span>
        <span aria-hidden className="animate-float-slow absolute -bottom-4 right-10 z-10 hidden rounded-full bg-oxblood px-3.5 py-2 font-display text-[14px] font-extrabold text-white shadow-[0_12px_30px_rgba(122,31,43,0.55)] sm:block">−0.25</span>
        <Tilt3D max={5}><AnalysisDash /></Tilt3D>
      </Reveal>
    </section>
  );
}

/** 4b. Convert: the institute-round packs, as three tilting glass cards. Shown once interview prep is open. */
export function HomeInterview({ d }: { d: HomeData }) {
  if (d.soon) return null;
  const rows = d.institutes.filter((r) => r.p && r.inst.featured);
  const more = d.institutes.filter((r) => r.p && !r.inst.featured);
  return (
    <section id="interview" aria-labelledby="interview-title" className="relative scroll-mt-24">
      <Drift className="-left-24 top-6 size-[380px] rounded-full bg-oxblood/30 blur-[110px]" speed={0.07} />
      <Head eyebrow="Step 2 · Prepare" id="interview-title" title="Rehearse *the round* you were called to." body="Mock PIs, group discussions, WAT and SOP reviews, and packs built around how GIM, SPJIMR, GLIM, XLRI, XIM, IMT and TAPMI select." />
      <div className="grid gap-5 md:grid-cols-3">
        {rows.map(({ inst, p }, i) => p && (
          <Reveal key={inst.id} delay={i * 100} className="h-full">
            <Tilt3D className="h-full">
              <Link href="/packages#institutes" data-track={`home_inst_${inst.id}`} className="beam glass-dark group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 no-underline ring-1 ring-gold/30 hover:no-underline">
                <span aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-gold/25 blur-3xl" />
                <InstituteLogo i={inst} height={30} className="relative h-14 w-fit max-w-full shadow-[0_14px_34px_rgba(0,0,0,0.5)]" />
                <p className="relative mt-4 font-display text-[22px] font-bold leading-tight text-surface">{inst.round}</p>
                <p className="relative text-[12.5px] text-dark-soft">{inst.name}</p>
                <p className="relative mt-3 flex-1 text-[13.5px] leading-[1.6] text-dark-body">{inst.hook}</p>
                <p className="relative mt-5 flex items-baseline gap-2"><span className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[34px] font-extrabold leading-none text-transparent">{rs(p)}</span>{priceView(p).strikePaise !== null && <s className="text-[13px] text-dark-muted">{formatPaise(priceView(p).strikePaise!)}</s>}</p>
                <span className="relative mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-gold">See the pack <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
              </Link>
            </Tilt3D>
          </Reveal>
        ))}
      </div>
      {more.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {more.map(({ inst, p }, i) => p && (
            <Reveal key={inst.id} delay={i * 80} className="h-full">
              <Link href="/packages#institutes" data-track={`home_inst_${inst.id}`} className="glass-dark group flex h-full flex-col justify-between gap-4 rounded-3xl p-5 no-underline ring-1 ring-white/12 hover:no-underline hover:ring-gold/40">
                <div className="flex items-center justify-between gap-3">
                  <InstituteLogo i={inst} height={28} className="px-3 py-2" />
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-teal-line"><span aria-hidden className="anim-pulse-soft size-1.5 rounded-full bg-teal" />Live</span>
                </div>
                <p className="font-display text-[16px] font-bold leading-tight text-surface">{inst.round}</p>
                <p className="flex items-center justify-between gap-3"><span className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[26px] font-extrabold leading-none text-transparent">{rs(p)}</span><span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-gold">See the pack <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span></p>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
      <Reveal className="mt-5">
        <div className="glass-dark flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5 ring-1 ring-white/10">
          <p className="max-w-[60ch] text-[14px] leading-[1.6] text-dark-text">Also: {[d.mockPi && `Mock PI ${rs(d.mockPi)}`, d.panel && `Panel PI ${rs(d.panel)}`, d.gd && `Mock GD ${rs(d.gd)}`, d.starter && `Interview Starter ${rs(d.starter)}`].filter(Boolean).join(" · ")}.</p>
          <ButtonLink href="/packages" variant="onDark" size="sm" data-track="home_interview_all">See all interview prep <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

/** The pack to lead with: GIM's Achievers Round, in full, with SPJIMR and GLIM beside it. Only shown once interview prep is on sale. */
export function HomeGim({ d }: { d: HomeData }) {
  if (d.soon) return null;
  const gim = d.institutes.find((r) => r.inst.id === "gim");
  if (!gim?.p) return null;
  const { inst, p } = gim;
  const v = priceView(p);
  const others = byLiveOrder(d.institutes.filter((r) => r.inst.id !== "gim" && r.inst.featured && r.p).map((r) => ({ ...r, id: r.inst.id })));
  const seats = p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : 0;
  return (
    <section id="gim" aria-labelledby="gim-title" className="relative scroll-mt-24">
      <Drift className="-left-24 top-10 size-[420px] rounded-full bg-gold/20 blur-[120px]" speed={0.07} />
      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Reveal className="h-full">
          <Tilt3D className="h-full">
            <article className="beam glass-dark relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 ring-1 ring-gold/40 sm:p-8">
              <span aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-gold/25 blur-3xl" />
              <div className="relative flex flex-wrap items-center gap-3">
                <InstituteLogo i={inst} height={34} className="px-4 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.5)]" />
                <span className="flex items-center gap-1.5 rounded-full bg-teal/20 px-3 py-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-teal-line ring-1 ring-teal/40"><span aria-hidden className="anim-pulse-soft size-1.5 rounded-full bg-teal" />Live now</span>
              </div>
              <h2 id="gim-title" className="relative mt-5 font-display text-[30px] font-bold leading-[1.08] text-surface sm:text-[40px]">GIM <span className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent">Achievers Round</span> pack</h2>
              <p className="relative mt-3 max-w-[56ch] text-[15px] leading-[1.65] text-dark-body">{inst.hook} Prepare for it with mocks built around your own profile, not generic questions.</p>
              <ul className="relative mt-5 flex flex-col gap-2.5">{p.includes.map((b) => <li key={b} className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-dark-text"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal/30 text-teal-line"><Check className="size-3" aria-hidden /></span>{b}</li>)}</ul>
              <div className="relative mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-white/10 pt-5">
                <div>
                  <p className="flex items-baseline gap-2.5"><span className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[44px] font-extrabold leading-none text-transparent">{formatPaise(v.payablePaise)}</span>{v.strikePaise !== null && <s className="text-[15px] text-dark-muted">{formatPaise(v.strikePaise)}</s>}</p>
                  {seats > 0 && <p className="mt-1.5 text-[12.5px] font-semibold text-gold">Launch price for the first {seats} {seats === 1 ? "student" : "students"}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <ButtonLink href={buyHref(p)} variant="onDark" size="lg" className="rounded-xl" data-track="home_gim_buy">Get the GIM pack <ArrowRight className="size-4" /></ButtonLink>
                  <Link href="/packages#institutes" data-track="home_gim_how" className="text-[13.5px] font-semibold text-gold no-underline underline-offset-4 hover:underline">How the round works</Link>
                </div>
              </div>
            </article>
          </Tilt3D>
        </Reveal>
        <div className="flex flex-col gap-5">
          {others.map(({ inst: o, p: op }, k) => op && (
            <Reveal key={o.id} delay={(k + 1) * 100} className="flex-1">
              <Tilt3D className="h-full">
                <Link href="/packages#institutes" data-track={`home_${o.id}_card`} className="glass-dark group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-3xl p-5 no-underline ring-1 ring-white/15 hover:no-underline hover:ring-gold/40">
                  <div className="flex items-center justify-between gap-3">
                    <InstituteLogo i={o} height={26} className="px-3.5 py-2" />
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase leading-none tracking-[0.1em] text-teal-line"><span aria-hidden className="anim-pulse-soft size-1.5 rounded-full bg-teal" />Live</span>
                  </div>
                  <div>
                    <p className="font-display text-[19px] font-bold leading-tight text-surface">{o.round}</p>
                    <p className="mt-1 text-[13px] leading-[1.55] text-dark-soft">{o.hook}</p>
                  </div>
                  <p className="flex items-center justify-between gap-3"><span className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[28px] font-extrabold leading-none text-transparent">{rs(op)}</span><span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-gold">See the pack <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span></p>
                </Link>
              </Tilt3D>
            </Reveal>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-[11.5px] leading-[1.6] text-dark-muted">Not affiliated with any institute. Names and logos belong to the institutes and only show which round a pack is for. Selection processes change every year: read the institute&apos;s own notice.</p>
    </section>
  );
}

/** The big packs, right under the GIM spotlight: four, six or more mock PIs, GDs included, with mentorship on WhatsApp and chat. */
export function HomePacks({ d }: { d: HomeData }) {
  if (d.soon || d.bigPacks.length === 0) return null;
  return (
    <section id="packs" aria-labelledby="packs-title" className="relative scroll-mt-24">
      <Drift className="-right-24 top-10 size-[360px] rounded-full bg-oxblood/30 blur-[110px]" speed={0.07} />
      <Head eyebrow="Big packs" id="packs-title" title="Four, six or more *mock interviews.*" body="For anyone with more than one call, or who wants every round rehearsed more than once. GDs included, and personal mentorship on WhatsApp and chat until your last interview." center />
      <BigPacksGrid packs={d.bigPacks} notes={d.bigNotes} track="home_pack" />
      <p className="mt-6 text-center"><Link href="/packages" data-track="home_packs_all" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-gold no-underline underline-offset-4 hover:underline">See every package <ArrowRight className="size-4" aria-hidden /></Link></p>
    </section>
  );
}

/** 5. Plan: the one-to-one calls. */
export function HomePlan({ d }: { d: HomeData }) {
  const calls = [
    { p: d.guidance, title: "Guidance call", mins: "30 minutes", body: "Where you stand today, which exams to aim for and what to do next. A clear read, in half an hour.", pts: ["Your scores and target colleges, honestly read", "Which exam and attempt make sense", "A clear next step"], beam: "beam-teal" },
    { p: d.strategy, title: "Strategy call", mins: "45 minutes", body: "A proper plan: your attempt strategy, a shortlist and the road ahead.", pts: ["Section-by-section attempt plan", "A college shortlist that fits your profile", "What to do after your result"], beam: "" },
  ];
  return (
    <section id="plan" aria-labelledby="plan-title" className="relative scroll-mt-24">
      <Drift className="-right-24 top-0 size-[360px] rounded-full bg-gold/20 blur-[100px]" speed={0.07} />
      <Head eyebrow="Step 1 · Plan" id="plan-title" title="Talk to someone who *has done it.*" body="One-to-one, on Zoom, with a person from our team who has been through admissions. Pick the call that fits where you are." />
      <div className="grid gap-5 md:grid-cols-2">
        {calls.map((c, i) => c.p && (
          <Reveal key={c.title} delay={i * 100} className="h-full">
            <Tilt3D className="h-full">
              <article className={clsx("beam glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 ring-white/10 sm:p-7", c.beam)}>
                <div className="relative flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-semibold text-dark-text"><span className="anim-pulse-soft size-2 rounded-full bg-teal" /><Video className="size-3.5 text-gold" aria-hidden />Live on Zoom</span><span className="text-[12px] font-bold text-gold">{c.mins}</span></div>
                <div className="relative mt-5 flex items-start justify-between gap-3"><h3 className="font-display text-[28px] font-bold text-surface">{c.title}</h3><p className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[40px] font-extrabold leading-none text-transparent">{rs(c.p)}</p></div>
                <p className="relative mt-3 text-[14px] leading-[1.65] text-dark-soft">{c.body}</p>
                <ul className="relative mt-5 flex flex-1 flex-col gap-3">{c.pts.map((t) => <li key={t} className="flex items-start gap-3 text-[13.5px] text-dark-text"><PhoneCall className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}</ul>
                <ButtonLink href="/guidance" variant="onDark" size="lg" className="relative mt-7">{`Book the ${c.title.toLowerCase()}`} <ArrowRight className="size-4" /></ButtonLink>
              </article>
            </Tilt3D>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6">
        <ol className="relative grid gap-4 rounded-3xl bg-white/[0.04] p-5 ring-1 ring-white/10 sm:grid-cols-3">
          <span aria-hidden className="anim-line-run absolute left-[12%] right-[12%] top-[34px] hidden h-px sm:block" />
          {["Pay securely online", "Pick two 2-hour windows that suit you", "We set the time and email your Zoom link"].map((t, i) => <li key={t} className="relative flex items-center gap-3.5 text-[13.5px] text-dark-text sm:flex-col sm:text-center"><span className="flex size-10 flex-none items-center justify-center rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] font-display text-[16px] font-extrabold text-[#16130F] shadow-[0_8px_24px_rgba(201,143,42,0.4)]">{i + 1}</span>{t}</li>)}
        </ol>
      </Reveal>
    </section>
  );
}

/** 7. A way in for anyone who is not sure where to start: a ring of cards turning around you. */
export function HomeStart({ d }: { d: HomeData }) {
  const options: Opt[] = [
    ...(d.soon ? [] : [
      { t: "I have an interview call", b: "Packs built around GIM's Achievers Round, GLIM and SPJIMR, and mock PIs for any other institute.", href: "/packages#institutes", cta: "See institute rounds" },
      { t: "I want practice that fits me", b: "Packs for freshers, work experience, PI or GD practice, a panel, or an interview a week away.", href: "/packages#needs", cta: d.starter ? `Interview packs from ${rs(d.starter)}` : "See the packs" },
    ]),
    { t: "I'm not sure yet", b: "Talk it through on a 30-minute call.", href: "/guidance", cta: d.guidance ? `Book a guidance call · ${rs(d.guidance)}` : "Book a guidance call" },
    { t: "I want a full plan", b: "A 45-minute strategy call: your attempt plan, a shortlist and what comes after results.", href: "/guidance", cta: d.strategy ? `Strategy call · ${rs(d.strategy)}` : "Strategy call" },
    ...(CAT_ON ? [{ t: "I'm sitting CAT", b: `${CAT_SERIES_TOTAL} full-length mocks in the real pattern.`, href: "/cat-mocks", cta: "CAT mocks" }] : []),
    ...(SNAP_ON ? [{ t: "I'm sitting SNAP", b: "Start with the free test mock and see the analysis.", href: "/mocks", cta: "SNAP mocks" }] : []),
    { t: "I'm sitting XAT", b: `${XAT_SERIES_TOTAL} full-length mocks with Decision Making.`, href: "/xat-mocks", cta: "XAT mocks" },
  ];
  return (
    <section id="start" aria-labelledby="start-title" className="relative mx-auto w-full max-w-[1120px] scroll-mt-24 overflow-hidden px-5">
      <Head eyebrow="Where do I start?" id="start-title" title="Tell us where you are. *We'll point the way.*" body="Drag the ring, or let it turn. Pick the card that sounds like you." center />
      <Carousel3D items={options} />
    </section>
  );
}

/** 8. What the business stands for, in plain words. */
export function HomeValues() {
  const items = [[ShieldCheck, "Original papers", "Written by us in the exam's pattern. Never leaked, never copied."], [Target, "Honest analysis", "Your score and where you lost marks. No made-up percentiles until enough students have sat a mock."], [Users, "People who converted", "The ones guiding you have been through admissions and the interviews."], [Compass, "Independent", "We are not affiliated with the IIMs or Symbiosis, and we say so."]] as const;
  return (
    <section id="values" aria-labelledby="values-title" className="relative scroll-mt-24">
      <Head eyebrow="Why The Converts Club" id="values-title" title="Practice you can trust, from people *who've been there.*" center />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([Icon, t, b], i) => (
          <Reveal key={t} as="li" delay={i * 90} className="h-full">
            <div className="glass-dark relative h-full rounded-3xl p-6 text-center ring-1 ring-white/10">
              <span className="relative mx-auto flex size-20 items-center justify-center"><span aria-hidden className="anim-spin-slow absolute inset-0 rounded-full border border-dashed border-gold/50" /><span aria-hidden className="anim-spin-slow-rev absolute inset-2 rounded-full border border-white/15" /><span className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)]"><Icon className="size-6" aria-hidden /></span></span>
              <h3 className="mt-4 font-display text-[18px] font-bold text-surface">{t}</h3>
              <p className="mt-2 text-[13px] leading-[1.65] text-dark-soft">{b}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/** Frequently asked questions: a dark accordion. */
export function HomeFaq({ items, title = "Before you *buy*", sub = "The honest answers, in plain words." }: { items: { q: string; a: string }[]; title?: string; sub?: string }) {
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative grid scroll-mt-24 gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <Reveal><p className="type-eyebrow text-gold">Questions</p></Reveal>
        <RevealWords id="faq-title" text={title} className="mt-4 font-display text-[34px] font-bold leading-[1.06] text-surface sm:text-[48px]" />
        <Reveal delay={150}><p className="mt-3 max-w-[34ch] text-[15px] leading-[1.7] text-dark-body">{sub}</p><Link href="/faq" className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-gold no-underline hover:no-underline">All questions <ArrowRight className="size-4" /></Link></Reveal>
      </div>
      <div className="flex flex-col gap-3">
        {items.map((f, i) => (
          <Reveal key={f.q} delay={i * 60}>
            <details className="group glass-dark rounded-2xl px-5 py-4 ring-1 ring-white/10 transition-colors open:bg-white/[0.07] open:ring-gold/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold leading-[1.4] text-surface [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="flex size-7 flex-none items-center justify-center rounded-full bg-gold/15 text-[16px] text-gold transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="faq-body mt-3 text-pretty text-[14px] leading-[1.7] text-dark-soft">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function HomeFinal({ d }: { d: HomeData }) {
  return (
    <section id="home-final" className="relative isolate overflow-hidden rounded-3xl bg-night px-6 py-16 text-center shadow-pop ring-1 ring-white/10 sm:px-10 sm:py-24">
      <span aria-hidden className="anim-aurora-a absolute left-1/2 top-0 -z-10 size-[560px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-oxblood/60 blur-[110px]" />
      <span aria-hidden className="anim-aurora-b absolute -bottom-40 right-0 -z-10 size-[420px] rounded-full bg-gold/30 blur-[110px]" />
      <span aria-hidden className="anim-spin-slow absolute left-1/2 top-1/2 -z-10 size-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/25" />
      <span aria-hidden className="anim-spin-slow-rev absolute left-1/2 top-1/2 -z-10 size-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
      <Reveal className="relative mx-auto max-w-[660px]">
        <h2 className="font-display text-[36px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[54px]">Start with one conversation, or a mock interview.</h2>
        <p className="mx-auto mt-5 max-w-[48ch] text-[16px] leading-[1.7] text-dark-soft">The interview is the last gate before the offer letter. Begin where you are, and we&apos;ll be there for the rest.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Magnetic>
            <Link href={d.soon ? "/guidance" : "/packages"} data-track="home_final_prep" className="group relative inline-flex min-h-[60px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-8 font-display text-[18px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_44px_rgba(201,143,42,0.5)] ring-1 ring-white/30 hover:no-underline hover:brightness-105">
              <span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">{d.soon ? "Book a guidance call" : "See interview prep"}</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden />
            </Link>
          </Magnetic>
          <Magnetic strength={0.2}><ButtonLink href={d.soon ? d.freeHref : "/guidance"} variant="secondary" size="lg" className="min-h-[60px] rounded-2xl border-white/20 bg-white/10 px-7 text-[15px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="home_final_call">{d.soon ? "Take a free test mock" : d.guidance ? `Guidance call · ${rs(d.guidance)}` : "Guidance call"}</ButtonLink></Magnetic>
        </div>
      </Reveal>
    </section>
  );
}

import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, BarChart3, Trophy, Timer, Check, Compass, FileText, Gauge, GraduationCap, Layers, Lock, MonitorPlay, PhoneCall, ShieldCheck, Sparkles, Target, TrendingDown, Users, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { ExamDemo } from "@/components/site/exam-demo";
import { buyHref } from "@/components/site/price";
import { BUNDLE_COUNT, CAT_ON, CAT_SERIES_TOTAL, CAT_XAT_COUNT, EXAMS_LABEL, SNAP_SERIES_COUNT, SNAP_XAT_COUNT, TRIPLE_COUNT, XAT_FACTS, XAT_SERIES_TOTAL } from "@/lib/cat";
import { ExamPreview } from "@/components/site/snap-sections";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

export interface HomeData {
  snapFive: CatalogProduct | null; snapTen: CatalogProduct | null;
  /** Where the free test mocks lead: the student's mocks if signed in, otherwise a free sign-up. */
  freeHref: string;
  catPack: CatalogProduct | null; bundle: CatalogProduct | null; triple: CatalogProduct | null;
  xatPack: CatalogProduct | null; snapXat: CatalogProduct | null; catXat: CatalogProduct | null;
  guidance: CatalogProduct | null; strategy: CatalogProduct | null;
  live: { snap: number; cat: number; xat: number };
}
const rs = (p: CatalogProduct | null) => (p ? formatPaise(priceView(p).payablePaise) : "");
const was = (p: CatalogProduct | null) => (p?.mrpPaise ? formatPaise(p.mrpPaise) : null);

function Eyebrow({ children, tone = "oxblood" }: { children: React.ReactNode; tone?: "oxblood" | "gold" }) {
  return <p className={clsx("type-eyebrow", tone === "gold" ? "text-gold" : "text-oxblood")}>{children}</p>;
}

/** 1. The promise, with the real exam screen running beside it. */
export function HomeHero({ d }: { d: HomeData }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-hero shadow-lift">
      <span aria-hidden className="absolute -left-24 top-24 size-72 rounded-full bg-oxblood/10 blur-3xl" />
      <span aria-hidden className="absolute -right-20 -top-16 size-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-16 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="min-w-0 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-oxblood-line bg-white/80 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-oxblood shadow-xs backdrop-blur"><Sparkles className="size-3.5" aria-hidden />MBA admissions, from the first mock to the final call</span>
          <h1 className="type-display mt-5 text-ink sm:text-[54px] sm:leading-[1.03]">Crack the exam. <span className="bg-gradient-to-r from-oxblood via-[#b4414f] to-gold bg-clip-text text-transparent">Plan the route.</span> Convert the call.</h1>
          <p className="mt-5 max-w-[54ch] text-pretty text-[16px] leading-[1.7] text-ink-muted">Mocks that behave like the real {EXAMS_LABEL}, with an analysis of exactly where your marks went. One-to-one guidance from people who have been through admissions. And interview preparation is coming soon.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href={d.freeHref} size="lg" className="px-6" data-track="home_start_mock">Take a free test mock <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink href="/guidance" variant="secondary" size="lg" className="px-5" data-track="home_start_call">{d.guidance ? `Book a guidance call · ${rs(d.guidance)}` : "Book a guidance call"}</ButtonLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-ink-2">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Original papers, honest analysis"], [Video, "Real people on Zoom"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[520px] pb-10 sm:pb-20 sm:pt-6 lg:max-w-none">
          <div className="sm:rotate-[1.5deg] sm:transition-transform sm:duration-500 sm:hover:rotate-0">{CAT_ON ? <ExamDemo /> : <ExamPreview />}</div>
          <div aria-hidden className="absolute -left-4 top-0 z-10 hidden w-[170px] animate-float-slow rounded-2xl border border-line bg-white p-3 shadow-lift sm:block">
            <p className="type-label text-ink-faint">Server-kept clock</p>
            <div className="mt-2 flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Timer className="size-4" /></span><p className="text-[12px] font-bold leading-[1.3] text-ink">{CAT_ON ? "Sections switch when 40:00 runs out" : "The clock runs on our server, like the real exam"}</p></div>
          </div>
          <div aria-hidden className="absolute -left-3 bottom-0 z-10 hidden w-[200px] animate-float rounded-2xl border border-line bg-white p-3 shadow-lift sm:block">
            <p className="type-label text-ink-faint">After you submit</p>
            <div className="mt-2 flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-teal-tint text-teal"><Trophy className="size-4" /></span><div><p className="tnum text-[15px] font-bold leading-none text-ink">{CAT_ON ? "96 / 204" : "38 / 60"}</p><p className="mt-1 text-[11px] text-ink-muted">and where the marks went</p></div></div>
          </div>
          <div aria-hidden className="absolute -right-3 bottom-8 z-10 hidden w-[170px] animate-float rounded-2xl bg-night p-3 text-surface shadow-pop ring-1 ring-white/10 sm:block">
            <p className="type-eyebrow text-gold">Real marking</p>
            <p className="mt-1 font-display text-[18px] font-bold leading-none">{CAT_ON ? "+3 / −1" : "+1 / −0.25"}</p>
            <p className="mt-1 text-[11px] leading-[1.4] text-dark-soft">{CAT_ON ? "MCQ and type-in, like CAT" : "Negative marking, like the real exam"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The three stages, as a strip right under the hero. */
export function HomePath() {
  const steps = [
    { n: "1", icon: MonitorPlay, title: "Practice", sub: `${EXAMS_LABEL} mocks on the real exam screen.`, tag: "Live", live: true },
    { n: "2", icon: Compass, title: "Plan", sub: "One-to-one guidance and strategy calls on Zoom", tag: "Live", live: true },
    { n: "3", icon: GraduationCap, title: "Convert", sub: "Interview preparation", tag: "Coming soon", live: false },
  ];
  return (
    <ol className="grid gap-3 md:grid-cols-3" aria-label="The journey">
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <Reveal key={s.title} as="li" delay={i * 70} className={clsx("relative flex items-center gap-4 rounded-2xl border p-4 shadow-card", s.live ? "border-line bg-card" : "border-dashed border-line-strong bg-surface")}>
            <span className={clsx("relative flex size-[46px] flex-none items-center justify-center rounded-xl", s.live ? "bg-brand text-white shadow-glow" : "bg-line-soft text-ink-faint")}><Icon className="size-5" aria-hidden /><span className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full bg-white text-[10px] font-bold text-oxblood shadow-xs">{s.n}</span></span>
            <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="font-display text-[17px] font-bold leading-tight text-ink">{s.title}</span><span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none", s.live ? "bg-teal-tint text-teal" : "bg-gold-tint text-gold-deep")}>{s.tag}</span></span><span className="mt-0.5 block text-[12.5px] leading-[1.45] text-ink-muted">{s.sub}</span></span>
          </Reveal>
        );
      })}
    </ol>
  );
}

/** 2. Why it is worth trusting: four things that are true of every mock and call. */
export function HomeProof() {
  const items = [
    [MonitorPlay, "The real screen", "Section tabs, palette, review flags, negative marking and a server-kept clock, just like the exam."],
    [TrendingDown, "Why you lost marks", "Careless, concept gap, too slow or never reached: sorted for you, not just a score."],
    [FileText, "Every question solved", "A worked solution for every question, with the traps in the wrong options explained."],
    [Users, "Real people", "Guidance from people on our team who have been through admissions."],
  ] as const;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="What you get">
      {items.map(([Icon, t, b], i) => (
        <Reveal key={t} as="li" delay={i * 60} className="rounded-2xl border border-line bg-card p-5 shadow-xs"><span className="flex size-10 items-center justify-center rounded-xl bg-oxblood-tint text-oxblood"><Icon className="size-5" aria-hidden /></span><h3 className="mt-3 text-[14.5px] font-bold text-ink">{t}</h3><p className="mt-1.5 text-[12.5px] leading-[1.65] text-ink-muted">{b}</p></Reveal>
      ))}
    </ul>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <li className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-ink-2"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal-tint text-teal"><Check className="size-3" aria-hidden /></span><span>{children}</span></li>;
}

/** 3. Practice: each exam on sale side by side (CAT only when CAT_ON), then the bundles. */
export function HomePractice({ d }: { d: HomeData }) {
  return (
    <section id="practice" aria-labelledby="practice-title" className="scroll-mt-24">
      <Reveal className="mb-6 max-w-[640px]"><Eyebrow>Step 1 · Practice</Eyebrow><h2 id="practice-title" className="type-display mt-3 text-ink">Real screens. Real marking. Every exam you&apos;re sitting.</h2><p className="mt-3 text-[15px] leading-[1.7] text-ink-muted">Pick the exam you are sitting. Each mock ends with the analysis that tells you what to fix before the next one.</p></Reveal>
      <div className={clsx("grid gap-4", CAT_ON ? "lg:grid-cols-3" : "md:grid-cols-2")}>
        {CAT_ON && <Reveal className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-white/10">
            <span aria-hidden className="absolute -right-12 -top-12 size-48 rounded-full bg-oxblood/45 blur-3xl" />
            <div className="relative flex items-center justify-between"><span className="font-display text-[26px] font-bold">CAT 2026</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-gold">{d.live.cat} of {CAT_SERIES_TOTAL} live</span></div>
            <p className="relative mt-1 text-[13px] text-dark-soft">68 questions · 120 minutes · 204 marks</p>
            <ul className="relative mt-5 flex flex-1 flex-col gap-2.5 text-[13px] leading-[1.55] text-dark-text">
              {["Three sections of 40 minutes (VARC, DILR, QA) that switch by themselves", "MCQs and type-in answers: +3, −1 for a wrong MCQ, no negative on type-in", "Analysis by section and topic, and a worked solution for all 68 questions"].map((t) => <li key={t} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}
            </ul>
            <div className="relative mt-6">
              <p className="tnum font-display text-[32px] font-bold leading-none">{rs(d.catPack)} {was(d.catPack) && <s className="ml-1 text-[14px] font-medium text-dark-muted">{was(d.catPack)}</s>}</p>
              <p className="mt-1 text-[12px] text-gold">{CAT_SERIES_TOTAL} CAT mocks{d.catPack ? ` · ${formatPaise(Math.round(priceView(d.catPack).payablePaise / CAT_SERIES_TOTAL))} a mock` : ""}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href="/cat-mocks" variant="onDark" data-track="home_cat_open">See the CAT mocks <ArrowRight className="size-4" /></ButtonLink><Link href={d.freeHref} className="text-[12.5px] font-semibold text-gold underline-offset-2 hover:underline" data-track="home_cat_free">Free test mock</Link></div>
            </div>
          </article>
        </Reveal>}
        <Reveal delay={80} className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-card">
            <div className="flex items-center justify-between"><span className="font-display text-[26px] font-bold text-ink">SNAP 2026</span><span className="rounded-full bg-teal-tint px-2.5 py-1 text-[11px] font-semibold text-teal">{d.live.snap} of {SNAP_SERIES_COUNT} live</span></div>
            <p className="mt-1 text-[13px] text-ink-muted">60 questions · 60 minutes · 4 sections</p>
            <ul className="mt-5 flex flex-1 flex-col gap-2.5"><Row>The real SNAP screen: question palette, review flags and a countdown on a server clock</Row><Row>+1 for a right answer, −0.25 for a wrong one, nothing for a skip</Row><Row>The same analysis and worked solutions, and a PDF to revise from</Row></ul>
            <div className="mt-6">
              <p className="tnum font-display text-[32px] font-bold leading-none text-ink">{rs(d.snapFive)} {was(d.snapFive) && <s className="ml-1 text-[14px] font-medium text-ink-faint">{was(d.snapFive)}</s>}</p>
              <p className="mt-1 text-[12px] font-medium text-teal">5 SNAP mocks{d.snapFive ? ` · ${formatPaise(Math.round(priceView(d.snapFive).payablePaise / 5))} a mock` : ""} · 10 for {rs(d.snapTen)}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href="/mocks" variant="dark" data-track="home_snap_open">See the SNAP mocks <ArrowRight className="size-4" /></ButtonLink><Link href={d.freeHref} className="text-[12.5px] font-semibold text-oxblood underline-offset-2 hover:underline" data-track="home_snap_free">Free test mock</Link></div>
            </div>
          </article>
        </Reveal>
        <Reveal delay={160} className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-white/10">
            <span aria-hidden className="absolute -left-12 -top-12 size-48 rounded-full bg-gold/25 blur-3xl" />
            <div className="relative flex items-center justify-between"><span className="font-display text-[26px] font-bold">XAT 2027</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-gold">{d.live.xat} of {XAT_SERIES_TOTAL} live</span></div>
            <p className="relative mt-1 text-[13px] text-dark-soft">{XAT_FACTS.questions} questions · 3 hours · with Decision Making</p>
            <ul className="relative mt-5 flex flex-1 flex-col gap-2.5 text-[13px] leading-[1.55] text-dark-text">
              {["Part 1 on one 170-minute clock: Verbal & Logical Reasoning, Decision Making, Quant & DI", "+1, −0.25, and the real rule on blanks. General Knowledge is optional in a mock", "Analysis by section and topic, and a worked solution for all 95 questions"].map((t) => <li key={t} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}
            </ul>
            <div className="relative mt-6">
              <p className="tnum font-display text-[32px] font-bold leading-none">{rs(d.xatPack)} {was(d.xatPack) && <s className="ml-1 text-[14px] font-medium text-dark-muted">{was(d.xatPack)}</s>}</p>
              <p className="mt-1 text-[12px] text-gold">{XAT_SERIES_TOTAL} XAT mocks{d.xatPack ? ` · ${formatPaise(Math.round(priceView(d.xatPack).payablePaise / XAT_SERIES_TOTAL))} a mock` : ""}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><ButtonLink href="/xat-mocks" variant="onDark" data-track="home_xat_open">See the XAT mocks <ArrowRight className="size-4" /></ButtonLink><Link href={d.freeHref} className="text-[12.5px] font-semibold text-gold underline-offset-2 hover:underline" data-track="home_xat_free">Free test mock</Link></div>
            </div>
          </article>
        </Reveal>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {CAT_ON && d.triple && (
          <Reveal className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-gold/40">
              <span aria-hidden className="absolute -right-12 -top-12 size-44 rounded-full bg-gold/25 blur-3xl" />
              <div className="relative flex flex-wrap items-start justify-between gap-3"><div><p className="type-eyebrow text-gold">Best value</p><h3 className="mt-1 font-display text-[22px] font-bold leading-tight">SNAP + CAT + XAT · {TRIPLE_COUNT} mocks</h3><p className="mt-1 text-[12.5px] leading-[1.55] text-dark-soft">SNAP {SNAP_SERIES_COUNT}, CAT {CAT_SERIES_TOTAL} and XAT {XAT_SERIES_TOTAL}. Every exam you might sit, on the real screen, for the lowest price per mock.</p></div><p className="tnum font-display text-[34px] font-bold leading-none">{rs(d.triple)}</p></div>
              <ul className="relative mt-5 grid grid-cols-3 gap-2.5">
                {([["SNAP", SNAP_SERIES_COUNT, "60 questions"], ["CAT", CAT_SERIES_TOTAL, "68 questions"], ["XAT", XAT_SERIES_TOTAL, "95 questions"]] as const).map(([e, n, q]) => <li key={e} className="rounded-2xl bg-white/[0.07] px-3 py-3 text-center ring-1 ring-white/10"><p className="tnum font-display text-[26px] font-bold leading-none text-gold">{n}</p><p className="mt-1.5 text-[13px] font-semibold">{e} mocks</p><p className="mt-0.5 text-[11px] text-dark-muted">{q} each</p></li>)}
              </ul>
              <div className="relative mt-auto flex flex-wrap items-center justify-between gap-3 pt-4"><p className="text-[12px] text-dark-soft">{was(d.triple) ? <><s>{was(d.triple)}</s> if bought separately · </> : null}{formatPaise(Math.round(priceView(d.triple).payablePaise / TRIPLE_COUNT))} a mock</p><ButtonLink href={buyHref(d.triple)} variant="onDark" data-track="home_triple">Buy all three <ArrowRight className="size-4" /></ButtonLink></div>
            </div>
          </Reveal>
        )}
        <Reveal delay={80} className={clsx("h-full", !(CAT_ON && d.triple) && "md:col-span-2")}>
          <div className="relative h-full overflow-hidden rounded-3xl border border-gold-line bg-gradient-to-r from-gold-tint via-white to-oxblood-tint p-6 shadow-card">
            <div className="flex items-start gap-3"><span className="flex size-11 flex-none items-center justify-center rounded-2xl bg-gold text-white shadow-glow"><Layers className="size-5" aria-hidden /></span><div><h3 className="font-display text-[20px] font-bold leading-tight text-ink">Sitting two exams?</h3><p className="mt-1 text-[12.5px] leading-[1.55] text-ink-muted">Pair them and pay less per mock.</p></div></div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {([[CAT_ON ? d.bundle : null, "SNAP + CAT", BUNDLE_COUNT, "home_bundle"], [d.snapXat, "SNAP + XAT", SNAP_XAT_COUNT, "home_snap_xat"], [CAT_ON ? d.catXat : null, "CAT + XAT", CAT_XAT_COUNT, "home_cat_xat"]] as const).filter(([p]) => p).map(([p, name, n, track]) => (
                <li key={name} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-line">
                  <div><p className="text-[14.5px] font-bold text-ink">{name} · {n} mocks</p><p className="text-[12px] text-ink-muted"><span className="tnum font-semibold text-ink">{rs(p)}</span>{was(p) ? <> <s>{was(p)}</s></> : null} · {formatPaise(Math.round(priceView(p!).payablePaise / n))} a mock</p></div>
                  <ButtonLink href={buyHref(p!)} variant="dark" size="sm" data-track={track}>Buy <ArrowRight className="size-4" /></ButtonLink>
                </li>
              ))}
            </ul>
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
    <section aria-labelledby="analysis-title" className="grid items-center gap-8 lg:grid-cols-2">
      <Reveal><Eyebrow>After every mock</Eyebrow><h2 id="analysis-title" className="type-display mt-3 text-ink">Not just a score. A list of what to fix.</h2><p className="mt-3 max-w-[50ch] text-[15px] leading-[1.7] text-ink-muted">A mock is only worth the time you spend learning from it. The moment you submit you see exactly where your marks went, so the next mock starts from a better place.</p>
        <ul className="mt-5 flex flex-col gap-3">{items.map(([Icon, t]) => <li key={t} className="flex items-start gap-3 text-[13.5px] leading-[1.55] text-ink-2"><span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}</ul></Reveal>
      <Reveal delay={100}>
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-lift" aria-label="Sample analysis">
          <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
          <div className="p-5">
            <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample analysis</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">{[["Score", CAT_ON ? "96 / 204" : "38 / 60"], ["Accuracy", "68%"], ["Attempted", CAT_ON ? "52 / 68" : "46 / 60"]].map(([k, v]) => <div key={k} className="rounded-xl bg-surface p-3"><p className="type-label text-ink-faint">{k}</p><p className="tnum mt-1.5 font-display text-[17px] font-bold text-ink">{v}</p></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">By section</p>
            <div className="mt-2 grid grid-cols-3 gap-2.5">{(CAT_ON ? [["VARC", 64, "bg-teal"], ["DILR", 38, "bg-oxblood"], ["QA", 52, "bg-gold"]] : [["English", 64, "bg-teal"], ["Reasoning", 38, "bg-oxblood"], ["Quant & DI", 52, "bg-gold"]]).map(([k, v, c]) => <div key={k as string} className="rounded-lg bg-surface p-2.5"><p className="text-[11px] text-ink-muted">{k}</p><div className="mt-1.5 h-1.5 rounded-full bg-line-soft"><div className={clsx("h-1.5 rounded-full", c as string)} style={{ width: `${v}%` }} /></div></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">What went wrong</p>
            <div className="mt-2 flex flex-col gap-1.5">{[["Rushed and wrong", 5, "w-[40%]"], ["Long time, still wrong", 4, "w-[32%]"], ["Never reached", 8, "w-[64%]"]].map(([k, n, w]) => <div key={k as string}><div className="flex justify-between text-[11.5px] text-ink-2"><span>{k}</span><span className="tnum font-semibold">{n}</span></div><div className="mt-1 h-1.5 rounded-full bg-line-soft"><div className={clsx("h-1.5 rounded-full bg-oxblood/70", w as string)} /></div></div>)}</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** 5. Plan: the one-to-one calls. */
export function HomePlan({ d }: { d: HomeData }) {
  const calls = [
    { p: d.guidance, title: "Guidance call", mins: "30 minutes", body: "Where you stand today, which exams to aim for and what to do next. A clear read, in half an hour.", pts: ["Your scores and target colleges, honestly read", "Which exam and attempt make sense", "A clear next step"] },
    { p: d.strategy, title: "Strategy call", mins: "45 minutes", body: "A proper plan: your attempt strategy, a shortlist and the road ahead.", pts: ["Section-by-section attempt plan", "A college shortlist that fits your profile", "What to do after your result"] },
  ];
  return (
    <section aria-labelledby="plan-title">
      <Reveal className="mb-6 max-w-[640px]"><Eyebrow>Step 2 · Plan</Eyebrow><h2 id="plan-title" className="type-display mt-3 text-ink">Talk to someone who has done it.</h2><p className="mt-3 text-[15px] leading-[1.7] text-ink-muted">One-to-one, on Zoom, with a person from our team who has been through admissions. Pick the call that fits where you are.</p></Reveal>
      <div className="grid gap-4 md:grid-cols-2">
        {calls.map((c, i) => c.p && (
          <Reveal key={c.title} delay={i * 80} className="h-full">
            <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-6 shadow-card">
              <div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-[22px] font-bold text-ink">{c.title}</h3><p className="mt-0.5 text-[12.5px] font-medium text-oxblood">{c.mins} · one-to-one on Zoom</p></div><p className="tnum font-display text-[30px] font-bold leading-none text-ink">{rs(c.p)}</p></div>
              <p className="mt-3 text-[13.5px] leading-[1.65] text-ink-muted">{c.body}</p>
              <ul className="mt-4 flex flex-1 flex-col gap-2">{c.pts.map((t) => <li key={t} className="flex items-start gap-2.5 text-[13px] text-ink-2"><PhoneCall className="mt-0.5 size-4 flex-none text-oxblood" aria-hidden />{t}</li>)}</ul>
              <ButtonLink href="/guidance" variant="dark" className="mt-5">{`Book the ${c.title.toLowerCase()}`} <ArrowRight className="size-4" /></ButtonLink>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-4"><ol className="grid gap-3 rounded-2xl border border-line bg-surface p-4 text-[12.5px] text-ink-2 sm:grid-cols-3">{["Pay securely online", "Pick two 2-hour windows that suit you", "We set the time and email your Zoom link"].map((t, i) => <li key={t} className="flex items-center gap-3"><span className="flex size-7 flex-none items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white">{i + 1}</span>{t}</li>)}</ol></Reveal>
    </section>
  );
}

/** 6. Convert: interview preparation is not open yet, so it is shown as coming soon and nothing more. */
export function HomeConvert() {
  return (
    <section aria-labelledby="convert-title" className="relative overflow-hidden rounded-3xl border border-dashed border-gold-line bg-gradient-to-br from-gold-tint via-white to-white px-6 py-8 shadow-card sm:px-10">
      <div className="relative flex flex-wrap items-center gap-6">
        <span className="flex size-14 flex-none items-center justify-center rounded-2xl bg-gold-tint text-gold-deep"><GraduationCap className="size-7" aria-hidden /></span>
        <div className="min-w-[260px] flex-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-1.5 text-[11.5px] font-semibold leading-none text-white"><Lock className="size-3.5" aria-hidden />Coming soon</span>
          <h2 id="convert-title" className="mt-3 font-display text-[24px] font-bold leading-[1.2] text-ink sm:text-[28px]">Step 3 · Convert: interview preparation</h2>
          <p className="mt-2 max-w-[56ch] text-[14.5px] leading-[1.7] text-ink-muted">Interview preparation is on the way. It will open after the SNAP season. Until then the mocks and the one-to-one calls are open.</p>
        </div>
        <ButtonLink href="/contact" variant="secondary" size="lg">Ask us about it <ArrowRight className="size-4" /></ButtonLink>
      </div>
    </section>
  );
}

/** 7. A way in for anyone who is not sure where to start. */
export function HomeStart({ d }: { d: HomeData }) {
  const options = [
    ...(CAT_ON ? [{ t: "I'm sitting CAT", b: `${CAT_SERIES_TOTAL} full-length mocks in the real pattern.`, href: "/cat-mocks", cta: "CAT mocks" }] : []),
    { t: "I'm sitting SNAP", b: "Start with the free test mock and see the analysis.", href: "/mocks", cta: "SNAP mocks" },
    { t: "I'm sitting XAT", b: `${XAT_SERIES_TOTAL} full-length mocks with Decision Making.`, href: "/xat-mocks", cta: "XAT mocks" },
    CAT_ON
      ? { t: "I'm sitting more than one", b: `${TRIPLE_COUNT} mocks across SNAP, CAT and XAT for one price.`, href: d.triple ? buyHref(d.triple) : "/cat-mocks", cta: d.triple ? `Get the full pack · ${rs(d.triple)}` : "See the packs" }
      : { t: "I'm sitting both", b: `${SNAP_XAT_COUNT} mocks across SNAP and XAT for one price.`, href: d.snapXat ? buyHref(d.snapXat) : "/mocks", cta: d.snapXat ? `Get both · ${rs(d.snapXat)}` : "See the packs" },
    { t: "I'm not sure yet", b: "Talk it through on a 30-minute call.", href: "/guidance", cta: "Book a guidance call" },
  ];
  return (
    <section aria-labelledby="start-title">
      <Reveal className="mb-5 max-w-[620px]"><Eyebrow>Where do I start?</Eyebrow><h2 id="start-title" className="type-display mt-3 text-ink">Tell us where you are. We&apos;ll point the way.</h2></Reveal>
      <div className={clsx("grid gap-3 sm:grid-cols-2", options.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
        {options.map((o, i) => (
          <Reveal key={o.t} delay={i * 60} className="h-full"><Link href={o.href} className="group flex h-full flex-col rounded-2xl border border-line bg-card p-5 no-underline shadow-xs transition-all hover:-translate-y-1 hover:border-oxblood/40 hover:shadow-card hover:no-underline"><p className="font-display text-[17px] font-bold leading-snug text-ink">{o.t}</p><p className="mt-1.5 flex-1 text-[12.5px] leading-[1.6] text-ink-muted">{o.b}</p><span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-oxblood">{o.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span></Link></Reveal>
        ))}
      </div>
    </section>
  );
}

/** 8. What the business stands for, in plain words. */
export function HomeValues() {
  const items = [[ShieldCheck, "Original papers", "Written by us in the exam's pattern. Never leaked, never copied."], [Target, "Honest analysis", "Your score and where you lost marks. No made-up percentiles until enough students have sat a mock."], [Users, "People who converted", "The ones guiding you have been through admissions and the interviews."], [Compass, "Independent", "We are not affiliated with the IIMs or Symbiosis, and we say so."]] as const;
  return (
    <section aria-labelledby="values-title" className="rounded-3xl border border-line bg-card px-6 py-10 shadow-card sm:px-10">
      <Reveal className="mx-auto max-w-[620px] text-center"><Eyebrow>Why The Converts Club</Eyebrow><h2 id="values-title" className="type-display mt-3 text-ink">Practice you can trust, from people who&apos;ve been there.</h2></Reveal>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map(([Icon, t, b], i) => <Reveal key={t} as="li" delay={i * 70} className="text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><Icon className="size-5" aria-hidden /></span><h3 className="mt-3 text-[14.5px] font-bold text-ink">{t}</h3><p className="mt-1.5 text-[12.5px] leading-[1.65] text-ink-muted">{b}</p></Reveal>)}</ul>
    </section>
  );
}

export function HomeFinal({ d }: { d: HomeData }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-night px-6 py-12 text-center shadow-pop ring-1 ring-white/10 sm:px-10">
      <span aria-hidden className="absolute left-1/2 top-0 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-oxblood/50 blur-3xl" />
      <Reveal className="relative mx-auto max-w-[580px]">
        <h2 className="type-display text-surface">Start with a free mock, or one conversation.</h2>
        <p className="mt-4 text-[15px] leading-[1.7] text-dark-soft">The exam is the first gate and the interview is the last. Begin where you are, and we&apos;ll be there for the rest.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href={d.freeHref} variant="onDark" size="lg" className="px-6">Take a free test mock <ArrowRight className="size-4" /></ButtonLink>
          <ButtonLink href="/guidance" variant="secondary" size="lg" className="border-white/15 bg-white/10 text-surface hover:bg-white/15 hover:text-surface">{d.guidance ? `Guidance call · ${rs(d.guidance)}` : "Guidance call"}</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

import clsx from "clsx";
import { ArrowRight, Check, Clock, FileText, Layers, ListChecks, Lock, MonitorPlay, Scale, ShieldCheck, Target, TrendingDown } from "lucide-react";
import Link from "next/link";
import { AnalysisDash } from "@/components/fx/analysis-dash";
import { DmDemo } from "@/components/fx/dm-demo";
import { HeroScene } from "@/components/fx/hero-scene";
import { HeroStage } from "@/components/fx/hero-stage";
import { Words } from "@/components/fx/hero";
import { Magnetic } from "@/components/fx/magnetic";
import { PartsTimeline } from "@/components/fx/parts-timeline";
import { Particles } from "@/components/fx/particles";
import { RevealWords } from "@/components/fx/reveal-words";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Head } from "@/components/site/home-v2";
import { Price, buyHref } from "@/components/site/price";
import type { XatProducts } from "@/components/site/xat-sections";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { BUNDLE_COUNT, CAT_ON, CAT_SERIES_TOTAL, CAT_XAT_COUNT, SNAP_ON, SNAP_SERIES_COUNT, SNAP_XAT_COUNT, TRIPLE_COUNT, XAT_FACTS, XAT_SERIES_TOTAL } from "@/lib/cat";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

const rupees = (p: CatalogProduct) => formatPaise(priceView(p).payablePaise);
const mrp = (p: CatalogProduct) => (p.mrpPaise ? formatPaise(p.mrpPaise) : null);

export function XatHeroV2({ p, freeHref }: { p: XatProducts; freeHref: string }) {
  const stats = [[String(XAT_FACTS.questions), "questions, 5 options each"], ["3 hours", "170 min + 10 min GK"], ["+1 / −0.25", "Part 1 marking"], ["Decision Making", "cases, not formulas"], ["PDF", "analysis, with solutions"]] as const;
  return (
    <HeroStage id="top" className="relative isolate overflow-hidden bg-night text-surface">
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
      <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-6 px-5 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.02fr] lg:gap-10 lg:pb-16">
        <div className="min-w-0">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[11.5px] font-semibold leading-none text-gold">XAT 2027 mocks · new</span>
          <h1 className="mt-6 font-display text-[38px] font-bold leading-[1.05] tracking-[-0.01em] text-surface sm:text-[58px]">
            <Words text="Practise XAT" /><Words text="the way it is sat." from={2} className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" />
          </h1>
          <p className="mt-6 max-w-[52ch] animate-fade-up text-pretty text-[16.5px] leading-[1.7] text-dark-body [animation-delay:500ms]">Verbal &amp; Logical Reasoning, Decision Making and Quant &amp; DI in one 170-minute stretch, then General Knowledge, with the real marking. When you submit you get your analysis: where the marks went, what kind of mistakes cost you, and a worked solution for every question.</p>
          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-4 [animation-delay:600ms]">
            {p.pack && <Magnetic><Link href={buyHref(p.pack)} data-track="xat_hero_pack" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[16px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">{XAT_SERIES_TOTAL} XAT mocks · {rupees(p.pack)} {mrp(p.pack) && <s className="font-medium opacity-70">{mrp(p.pack)}</s>}</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></Link></Magnetic>}
            <Magnetic strength={0.2}><ButtonLink href={freeHref} variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="xat_hero_free">Take the free test mock</ButtonLink></Magnetic>
          </div>
          <ul className="mt-8 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-dark-soft [animation-delay:700ms]">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Marks, accuracy, topics"], [FileText, "Detailed PDF analysis"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-gold"><Icon className="size-3.5" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <HeroScene clockFrom={10199} clockNote="Part 1 · 170 minutes" />
      </div>
      <dl className="relative mx-auto grid max-w-[1180px] grid-cols-2 gap-px overflow-hidden border-t border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-5 [&>div]:bg-[#0f0c09]/80">
        {stats.map(([v, l]) => <div key={l} className="px-5 py-5 text-center"><dt className="sr-only">{l}</dt><dd className="bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[22px] font-extrabold leading-none text-transparent">{v}<span className="mt-1.5 block font-sans text-[11px] font-medium text-dark-muted [-webkit-text-fill-color:currentColor]">{l}</span></dd></div>)}
      </dl>
    </HeroStage>
  );
}

/** The XAT shape as a timeline, with the blank and General Knowledge rules underneath. */
export function XatShape() {
  const part1 = XAT_FACTS.sections.slice(0, 3);
  const gk = XAT_FACTS.sections[3];
  const rules = [
    [<><b>Part 1:</b> +1 for right, −0.25 for wrong. Switch freely between the three sections.</>],
    [<><b>Blanks:</b> {XAT_FACTS.freeSkips} unanswered are free, then −{XAT_FACTS.skipPenalty} for each further one.</>],
    [<><b>General Knowledge:</b> +1, no negative marking, scored apart from Part 1.</>],
    [<><b>It&apos;s a mock:</b> General Knowledge is optional. You do not have to sit all three hours.</>],
  ];
  return (
    <section id="shape" aria-labelledby="xat-pattern" className="scroll-mt-24">
      <Head eyebrow="The pattern" id="xat-pattern" title="The XAT shape, *part by part*" body="One long clock for Part 1, then a short separate part. Watch how the paper is cut." />
      <PartsTimeline part1={part1} gk={gk} part1Min={XAT_FACTS.part1Min} gkMin={XAT_FACTS.gkMin} />
      <ul className="mt-6 grid gap-4 text-[13.5px] leading-[1.6] text-dark-text sm:grid-cols-2 lg:grid-cols-4">
        {rules.map(([r], i) => <Reveal key={i} as="li" delay={i * 70} className="flex gap-3 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10"><Check className="mt-0.5 size-4 flex-none text-teal-line" aria-hidden /><span>{r}</span></Reveal>)}
      </ul>
    </section>
  );
}

/** Try a real Decision Making case. */
export function XatTry() {
  return (
    <section id="dm" aria-labelledby="dm-title" className="relative scroll-mt-24 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <Reveal><p className="type-eyebrow text-gold">Try Decision Making</p></Reveal>
        <RevealWords id="dm-title" text="The section *students fear.* Try one." className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[46px]" />
        <Reveal delay={150}><p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-dark-body">There is no formula for a Decision Making case. You weigh people, money and risk, and pick the best course of action. Answer this one and see every option explained, the way each case is explained after your mock.</p></Reveal>
        <Reveal delay={250}><p className="mt-4 text-[12.5px] leading-[1.6] text-dark-muted">Written for this page, not from any paper.</p></Reveal>
      </div>
      <Reveal delay={120}><DmDemo /></Reveal>
    </section>
  );
}

export function XatFeaturesV2Items() {
  return [
    [MonitorPlay, "The real screen", "Section tabs, question palette, mark for review and a countdown, the layout you will see on exam day."],
    [Scale, "Decision Making that teaches", "Cases with several questions each. Every solution explains why the best option wins and why each of the others falls short."],
    [Layers, "Part 1, then General Knowledge", "One 170-minute clock over three sections you can move between, then a separate 10-minute General Knowledge part."],
    [Lock, "A fair clock", "Time is kept on our server. Refreshing or closing the tab does not buy you extra minutes."],
    [TrendingDown, "Why you lost marks", "Every miss is sorted: careless, concept gap, too slow, or never reached. And you see exactly what your blanks cost."],
    [FileText, "A PDF to keep", "A detailed report with all 95 worked solutions, with the traps in the wrong options explained."],
  ] as const;
}

/** One pack as a dark glass card with the price drawn on the server (launch price, mentor code and all). */
export function PackCardDark({ product, label, title, subtitle, perMock, bullets, note, best, trackPrefix = "xat_buy" }: { product: CatalogProduct; label?: string; title: string; subtitle: string; perMock?: string; bullets: string[]; note?: string; best?: boolean; trackPrefix?: string }) {
  return (
    <article className={clsx("glass-dark relative flex h-full flex-col rounded-3xl p-6 ring-1", best ? "beam ring-gold/60" : "ring-white/10")}>
      <div className="min-h-[24px]">{label && <span className={clsx("inline-block whitespace-nowrap rounded-full px-2.5 py-[5px] text-[10.5px] font-extrabold uppercase leading-none tracking-wide", best ? "bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]" : "bg-white/10 text-gold")}>{label}</span>}</div>
      <h3 className="mt-3 font-display text-[22px] font-bold leading-[1.15] text-surface">{title}</h3>
      <p className="mt-1 text-[12.5px] leading-[1.4] text-dark-soft">{subtitle}</p>
      <div className="mt-4 border-t border-white/10 pt-4 text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:text-[36px] [&_.font-display]:font-extrabold [&_.font-display]:text-transparent">
        <Price product={product} className="text-[34px]" strikeClassName="text-dark-muted" onDark />
        {perMock && <p className="mt-1.5 text-[12px] font-medium text-gold">{perMock}</p>}
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2.5">{bullets.map((b) => <li key={b} className="flex items-start gap-2.5"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-teal/30 text-teal-line"><Check className="size-3" aria-hidden /></span><span className="text-[13px] leading-[1.5] text-dark-text">{b}</span></li>)}</ul>
      {note && <p className="mt-4 text-[11.5px] leading-[1.55] text-dark-muted">{note}</p>}
      <ButtonLink href={buyHref(product)} variant="onDark" size="lg" className="mt-5 w-full rounded-xl py-3.5" data-track={`${trackPrefix}_${product.slug}`}>Buy now</ButtonLink>
    </article>
  );
}

export function XatPacksV2({ p }: { p: XatProducts }) {
  if (!p.pack && !(SNAP_ON && p.snapXat) && !(CAT_ON && (p.catXat || p.triple))) return null;
  const per = (x: CatalogProduct, n: number) => `${formatPaise(Math.round(priceView(x).payablePaise / n))} a mock`;
  return (
    <section id="packs" aria-labelledby="xat-packs" className="scroll-mt-24">
      <Head eyebrow="Pick your pack" id="xat-packs" title={CAT_ON ? `${XAT_SERIES_TOTAL} XAT mocks, or *bundle them* with SNAP and CAT.` : SNAP_ON ? `${XAT_SERIES_TOTAL} XAT mocks, or *bundle them* with SNAP.` : `${XAT_SERIES_TOTAL} XAT mocks, *one pack.*`} center />
      <div className={CAT_ON ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-4" : SNAP_ON ? "mx-auto grid max-w-[780px] gap-5 sm:grid-cols-2" : "mx-auto grid max-w-[400px] gap-5"}>
        {p.pack && <Reveal className="h-full"><Tilt3D className="h-full"><PackCardDark product={p.pack} label="XAT" title="XAT 2027 mocks" subtitle={`${XAT_SERIES_TOTAL} full-length mocks`} perMock={per(p.pack, XAT_SERIES_TOTAL)} bullets={["95 questions, 3 hours each", "Part 1, then optional GK", "Analysis, solutions and a PDF"]} note="Mocks open one after another." /></Tilt3D></Reveal>}
        {SNAP_ON && p.snapXat && <Reveal delay={60} className="h-full"><Tilt3D className="h-full"><PackCardDark product={p.snapXat} label="Two exams" title="SNAP + XAT" subtitle={`${SNAP_XAT_COUNT} mocks · ${SNAP_SERIES_COUNT} SNAP + ${XAT_SERIES_TOTAL} XAT`} perMock={per(p.snapXat, SNAP_XAT_COUNT)} bullets={["The real screen for both exams", "Analysis, solutions and a PDF", "Credits kept separate"]} note="For anyone sitting SNAP and XAT." best={!(CAT_ON && p.triple)} /></Tilt3D></Reveal>}
        {CAT_ON && p.catXat && <Reveal delay={120} className="h-full"><Tilt3D className="h-full"><PackCardDark product={p.catXat} label="Two exams" title="CAT + XAT" subtitle={`${CAT_XAT_COUNT} mocks · ${CAT_SERIES_TOTAL} CAT + ${XAT_SERIES_TOTAL} XAT`} perMock={per(p.catXat, CAT_XAT_COUNT)} bullets={["The real screen for both exams", "Analysis, solutions and a PDF", "Credits kept separate"]} note="For anyone sitting CAT and XAT." /></Tilt3D></Reveal>}
        {CAT_ON && p.triple && <Reveal delay={180} className="h-full"><Tilt3D className="h-full"><PackCardDark best product={p.triple} label="Best value" title="SNAP + CAT + XAT" subtitle={`${TRIPLE_COUNT} mocks · all three exams`} perMock={per(p.triple, TRIPLE_COUNT)} bullets={[`SNAP ${SNAP_SERIES_COUNT} · CAT ${CAT_SERIES_TOTAL} · XAT ${XAT_SERIES_TOTAL}`, "Every exam on the real screen", "Analysis, solutions and a PDF"]} note="The lowest price per mock." /></Tilt3D></Reveal>}
      </div>
      <p className="mt-6 text-center text-[12.5px] leading-[1.6] text-dark-muted">{SNAP_ON ? <>Already have SNAP mocks ({SNAP_SERIES_COUNT})? Log in: your account shows a lower returning-student price for the XAT mocks.</> : null}{CAT_ON && <> The {BUNDLE_COUNT}-mock SNAP + CAT bundle is on the <a href="/cat-mocks" className="text-gold underline">CAT page</a>.</>}</p>
    </section>
  );
}

export function XatAnalysisV2() {
  const items = [[Clock, "Part 1 score out of 75, accuracy and attempt rate"], [Layers, "VALR, Decision Making and Quant & DI results, topic by topic"], [Clock, "What your blanks cost: the first 8 are free, the rest are −0.10 each"], [TrendingDown, "What went wrong: careless, concept gap, time lost, never reached"], [ListChecks, "A worked solution for all 95 questions, General Knowledge included"], [FileText, "A detailed PDF, stamped with your name"]] as const;
  return (
    <section aria-labelledby="xat-analysis" className="relative grid items-center gap-12 lg:grid-cols-2">
      <div>
        <Reveal><p className="type-eyebrow text-gold">The analysis</p></Reveal>
        <RevealWords id="xat-analysis" text="Not just a score. A list of *what to fix.*" className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[46px]" />
        <Reveal delay={150}><p className="mt-4 max-w-[50ch] text-[16px] leading-[1.7] text-dark-body">XAT punishes both careless guesses and too many blanks. Every attempt ends with a breakdown built to show exactly where your marks went, and what a better attempt strategy would have saved.</p></Reveal>
        <ul className="mt-7 flex flex-col gap-3.5">{items.map(([Icon, t], i) => <Reveal key={t} as="li" delay={200 + i * 70} className="flex items-start gap-3.5 text-[14.5px] leading-[1.55] text-dark-text"><span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-xl bg-gold/15 text-gold ring-1 ring-gold/30"><Icon className="size-4" aria-hidden /></span>{t}</Reveal>)}</ul>
      </div>
      <Reveal delay={120} className="relative">
        <span aria-hidden className="absolute inset-x-6 -inset-y-6 -z-10 rounded-full bg-gradient-to-br from-oxblood/50 to-gold/30 blur-[90px]" />
        <Tilt3D max={5}><AnalysisDash data={{ total: 75, score: 41, accuracy: 71, att: 83, of: 95, attLabel: "Answered", sections: [["VALR", 58, "bg-teal"], ["Decision Making", 71, "bg-gold"], ["QA & DI", 36, "bg-oxblood"]], wrong: [["Rushed and wrong", 6, 48], ["Long time, still wrong", 5, 40], ["Never reached", 9, 72]], note: "General Knowledge is scored apart: 13 / 20, not in your Part 1 score. Blanks: 12, which cost 0.4 (the first 8 are free)." }} /></Tilt3D>
      </Reveal>
    </section>
  );
}

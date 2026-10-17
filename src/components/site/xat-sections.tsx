import clsx from "clsx";
import { ArrowRight, BarChart3, Check, Clock, FileText, Gauge, Layers, ListChecks, Lock, MonitorPlay, Scale, ShieldCheck, Sparkles, Target, TrendingDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { PackCard } from "@/components/site/snap-sections";
import { buyHref } from "@/components/site/price";
import { BUNDLE_COUNT, CAT_SERIES_TOTAL, CAT_XAT_COUNT, SNAP_SERIES_COUNT, SNAP_XAT_COUNT, TRIPLE_COUNT, XAT_FACTS, XAT_SERIES_TOTAL } from "@/lib/cat";
import { XAT_STEPS } from "@/lib/xat-content";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

export interface XatProducts { pack: CatalogProduct | null; snapXat: CatalogProduct | null; catXat: CatalogProduct | null; triple: CatalogProduct | null }
const rupees = (p: CatalogProduct) => formatPaise(priceView(p).payablePaise);
const mrp = (p: CatalogProduct) => (p.mrpPaise ? formatPaise(p.mrpPaise) : null);

/** A drawn miniature of the XAT exam screen: Part 1 on its own clock, General Knowledge locked until it ends. Decorative. */
export function XatExamPreview() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-[#cfd6de] bg-white text-[#222] shadow-pop" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className="flex items-center justify-between bg-[#2f2f2f] px-3 py-2 text-[10.5px]"><span className="font-semibold text-[#e8e07a]">XAT 2027 Mock</span><span className="text-white/80">Tools ▾ · Accessibility</span></div>
      <div className="flex items-center justify-between border-b border-[#ddd] px-3 py-1 text-[9.5px] font-semibold text-[#444]"><span>Part 1 of 2</span><span><span className="font-normal text-[#666]">Exam time left : 2:41:20 · </span><span className="text-[#d9261c]">Part 1 time left : 2:31:20</span></span></div>
      <div className="flex border-b border-[#ddd] text-[10px] font-semibold"><span className="bg-[#f1f1f1] px-2.5 py-1.5 text-[#2f6aa6]">VALR</span><span className="bg-[#2f6aa6] px-2.5 py-1.5 text-white">Decision Making</span><span className="bg-[#f1f1f1] px-2.5 py-1.5 text-[#2f6aa6]">QA &amp; DI</span><span className="bg-[#f1f1f1] px-2.5 py-1.5 text-[#9a9a9a]">GK · Part 2</span></div>
      <div className="p-3">
        <p className="text-[9.5px] font-bold text-[#b8431a]">Question Type: MCQ · +1 / −0.25</p>
        <p className="mt-2 text-[11px] font-bold">Question No. 28.</p>
        <p className="mt-1.5 text-[10px] leading-[1.5]">The re-test shows two batches contain about 40% less iron than the label states. What should Ankita do?</p>
        <div className="mt-2 flex flex-col gap-1.5">{["(a) Resign from the plant", "(b) Report only the breakdown", "(c) Keep it between the two of them", "(d) Report the findings to the plant head", "(e) Inform a journalist"].map((t, i) => <span key={t} className="flex items-center gap-2 text-[9.5px]"><span className={clsx("size-2.5 rounded-full border border-[#888]", i === 3 && "border-[#2f6aa6] bg-[#2f6aa6]")} />{t}</span>)}</div>
      </div>
    </div>
  );
}

export function XatHero({ p }: { p: XatProducts }) {
  const stats = [[String(XAT_FACTS.questions), "questions, 5 options each"], ["3 hours", "170 min + 10 min GK"], ["+1 / −0.25", "Part 1 marking"], ["Decision Making", "cases, not formulas"], ["PDF", "analysis, with solutions"]] as const;
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-hero shadow-lift">
      <span aria-hidden className="absolute -left-24 top-24 size-72 rounded-full bg-oxblood/10 blur-3xl" />
      <span aria-hidden className="absolute -right-20 -top-16 size-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-oxblood-line bg-white/80 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-oxblood shadow-xs backdrop-blur"><Sparkles className="size-3.5" aria-hidden />XAT 2027 mocks · new</span>
          <h1 className="type-display mt-5 text-ink sm:text-[54px] sm:leading-[1.03]">Practise XAT <span className="bg-gradient-to-r from-oxblood via-[#b4414f] to-gold bg-clip-text text-transparent">the way it is sat</span>.</h1>
          <p className="mt-5 max-w-[52ch] text-pretty text-[16px] leading-[1.7] text-ink-muted">Verbal &amp; Logical Reasoning, Decision Making and Quant &amp; DI in one 170-minute stretch, then General Knowledge, with the real marking. When you submit you get your analysis: where the marks went, what kind of mistakes cost you, and a worked solution for every question.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {p.pack && <ButtonLink href={buyHref(p.pack)} size="lg" className="px-6" data-track="xat_hero_pack">{XAT_SERIES_TOTAL} XAT mocks · {rupees(p.pack)} {mrp(p.pack) && <s className="font-normal opacity-70">{mrp(p.pack)}</s>} <ArrowRight className="size-4" /></ButtonLink>}
            {p.triple && <ButtonLink href={buyHref(p.triple)} variant="secondary" size="lg" className="px-5" data-track="xat_hero_triple">All three exams: {TRIPLE_COUNT} mocks · {rupees(p.triple)}</ButtonLink>}
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-ink-2">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Marks, accuracy, topics"], [FileText, "Detailed PDF analysis"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[500px] sm:pt-6 lg:max-w-none">
          <div className="sm:rotate-[1.5deg] sm:transition-transform sm:duration-500 sm:hover:rotate-0"><XatExamPreview /></div>
        </div>
      </div>
      <dl className="relative grid grid-cols-2 border-t border-line bg-white/60 backdrop-blur sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([v, l]) => <div key={l} className="border-line px-5 py-4 text-center odd:max-sm:border-r lg:border-r lg:last:border-r-0"><dt className="sr-only">{l}</dt><dd className="font-display text-[20px] font-bold leading-none text-ink">{v}<span className="mt-1.5 block text-[11px] font-medium text-ink-muted">{l}</span></dd></div>)}
      </dl>
    </section>
  );
}

export function XatPattern() {
  return (
    <section aria-labelledby="xat-pattern" className="rounded-3xl border border-line bg-card px-6 py-10 shadow-card sm:px-10">
      <Reveal className="mx-auto max-w-[620px] text-center"><p className="type-eyebrow text-oxblood">The pattern</p><h2 id="xat-pattern" className="type-display mt-3 text-ink">The XAT shape, part by part</h2></Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {XAT_FACTS.sections.map((s, i) => (
          <Reveal key={s.short} delay={i * 70} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between"><span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-brand px-2 font-display text-[12px] font-bold text-white">{s.short}</span><span className={clsx("rounded-full px-2.5 py-1 text-[11px] font-semibold", i === 3 ? "bg-teal-tint text-teal" : "bg-gold-tint text-gold-deep")}>{i === 3 ? "Part 2 · 10 min" : "Part 1 · 170 min"}</span></div>
            <h3 className="mt-3 text-[15px] font-bold text-ink">{s.name}</h3>
            <p className="tnum mt-1 font-display text-[28px] font-bold leading-none text-ink">{s.questions}<span className="ml-1.5 text-[13px] font-medium text-ink-muted">questions</span></p>
          </Reveal>
        ))}
      </div>
      <ul className="mt-6 grid gap-3 text-[13px] leading-[1.6] text-ink-2 sm:grid-cols-2 lg:grid-cols-4">
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>Part 1:</b> +1 for right, −0.25 for wrong. Switch freely between the three sections.</span></li>
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>Blanks:</b> {XAT_FACTS.freeSkips} unanswered are free, then −{XAT_FACTS.skipPenalty} for each further one.</span></li>
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>General Knowledge:</b> +1, no negative marking, scored apart from Part 1.</span></li>
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>It&apos;s a mock:</b> General Knowledge is optional. You do not have to sit all three hours.</span></li>
      </ul>
    </section>
  );
}

export function XatFeatures() {
  const items = [
    [MonitorPlay, "The real screen", "Section tabs, question palette, mark for review and a countdown, the layout you will see on exam day."],
    [Scale, "Decision Making that teaches", "Cases with several questions each. Every solution explains why the best option wins and why each of the others falls short."],
    [Layers, "Part 1, then General Knowledge", "One 170-minute clock over three sections you can move between, then a separate 10-minute General Knowledge part."],
    [Lock, "A fair clock", "Time is kept on our server. Refreshing or closing the tab does not buy you extra minutes."],
    [TrendingDown, "Why you lost marks", "Every miss is sorted: careless, concept gap, too slow, or never reached. And you see exactly what your blanks cost."],
    [FileText, "A PDF to keep", "A detailed report with all 95 worked solutions, with the traps in the wrong options explained."],
  ] as const;
  return (
    <section aria-labelledby="xat-feat" className="relative overflow-hidden rounded-3xl bg-night px-6 py-12 text-surface shadow-lift ring-1 ring-white/10 sm:px-10 sm:py-14">
      <span aria-hidden className="absolute -left-16 -top-20 size-64 rounded-full bg-oxblood/40 blur-3xl" />
      <span aria-hidden className="absolute -bottom-24 right-0 size-72 rounded-full bg-gold/15 blur-3xl" />
      <Reveal className="relative mx-auto max-w-[640px] text-center"><p className="type-eyebrow text-gold">Why these mocks</p><h2 id="xat-feat" className="mt-3 font-display text-[30px] font-bold leading-[1.12] sm:text-[36px]">Practice that behaves like the real thing.</h2></Reveal>
      <ul className="relative mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([Icon, t, b], i) => (
          <Reveal key={t} as="li" delay={i * 60} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.07]"><span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-gold"><Icon className="size-5" aria-hidden /></span><h3 className="mt-3 text-[15px] font-bold">{t}</h3><p className="mt-1.5 text-[13px] leading-[1.65] text-dark-soft">{b}</p></Reveal>
        ))}
      </ul>
    </section>
  );
}

export function XatPacks({ p }: { p: XatProducts }) {
  if (!p.pack && !p.snapXat && !p.catXat && !p.triple) return null;
  const per = (x: CatalogProduct, n: number) => `${formatPaise(Math.round(priceView(x).payablePaise / n))} a mock`;
  return (
    <section id="packs" aria-labelledby="xat-packs" className="scroll-mt-24">
      <Reveal className="mb-5 max-w-[640px]"><p className="type-eyebrow text-oxblood">Pick your pack</p><h2 id="xat-packs" className="type-display mt-3 text-ink">{XAT_SERIES_TOTAL} XAT mocks, or bundle them with SNAP and CAT.</h2></Reveal>
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))" }}>
        {p.pack && <Reveal><PackCard product={p.pack} label="XAT" tone="light" perMock={per(p.pack, XAT_SERIES_TOTAL)} bullets={[`${XAT_SERIES_TOTAL} full-length XAT mocks, 95 questions each`, "Part 1 on one clock, then General Knowledge", "Instant analysis, solutions and a PDF for each", "Section, topic and time breakdown"]} note="Mocks open one after another; your credits work on any live mock." /></Reveal>}
        {p.snapXat && <Reveal delay={60}><PackCard product={p.snapXat} label={`SNAP + XAT · ${SNAP_XAT_COUNT} mocks`} tone="light" perMock={per(p.snapXat, SNAP_XAT_COUNT)} bullets={[`${SNAP_SERIES_COUNT} SNAP mocks and ${XAT_SERIES_TOTAL} XAT mocks`, "The real screen for both exams", "Instant analysis, solutions and a PDF for each", "SNAP and XAT credits kept separate"]} note="For anyone sitting SNAP and XAT." /></Reveal>}
        {p.catXat && <Reveal delay={120}><PackCard product={p.catXat} label={`CAT + XAT · ${CAT_XAT_COUNT} mocks`} tone="light" perMock={per(p.catXat, CAT_XAT_COUNT)} bullets={[`${CAT_SERIES_TOTAL} CAT mocks and ${XAT_SERIES_TOTAL} XAT mocks`, "The real screen for both exams", "Instant analysis, solutions and a PDF for each", "CAT and XAT credits kept separate"]} note="For anyone sitting CAT and XAT." /></Reveal>}
        {p.triple && <Reveal delay={180}><PackCard product={p.triple} label={`Best value · ${TRIPLE_COUNT} mocks`} tone="dark" perMock={per(p.triple, TRIPLE_COUNT)} bullets={[`SNAP ${SNAP_SERIES_COUNT} · CAT ${CAT_SERIES_TOTAL} · XAT ${XAT_SERIES_TOTAL}`, "Every exam on the real screen", "Instant analysis, solutions and a PDF for each", "All three exams, one price"]} note="The lowest price per mock." /></Reveal>}
      </div>
      <p className="mt-4 text-[12.5px] leading-[1.6] text-ink-muted">Already have SNAP ({SNAP_SERIES_COUNT}) or CAT ({CAT_SERIES_TOTAL}) mocks? Log in: your account shows a lower returning-student price for the XAT mocks. The {BUNDLE_COUNT}-mock SNAP + CAT bundle is on the <a href="/cat-mocks" className="underline">CAT page</a>.</p>
    </section>
  );
}

export function XatMarking() {
  const items = [[Gauge, "Part 1 score out of 75, accuracy and attempt rate"], [BarChart3, "VALR, Decision Making and Quant & DI results, topic by topic"], [Clock, "What your blanks cost: the first 8 are free, the rest are −0.10 each"], [TrendingDown, "What went wrong: careless, concept gap, time lost, never reached"], [ListChecks, "A worked solution for all 95 questions, General Knowledge included"], [FileText, "A detailed PDF, stamped with your name"]] as const;
  return (
    <section aria-labelledby="xat-analysis" className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <Reveal><p className="type-eyebrow text-oxblood">The analysis</p><h2 id="xat-analysis" className="type-display mt-3 text-ink">Not just a score. A list of what to fix.</h2><p className="mt-3 max-w-[50ch] text-[15px] leading-[1.7] text-ink-muted">XAT punishes both careless guesses and too many blanks. Every attempt ends with a breakdown built to show exactly where your marks went, and what a better attempt strategy would have saved.</p>
        <ul className="mt-5 flex flex-col gap-3">{items.map(([Icon, t]) => <li key={t} className="flex items-start gap-3 text-[13.5px] leading-[1.55] text-ink-2"><span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}</ul></Reveal>
      <Reveal delay={100}>
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-lift" aria-label="Sample analysis">
          <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
          <div className="p-5">
            <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample analysis</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">{[["Part 1 score", "41.3 / 75"], ["Accuracy", "71%"], ["Blank", "12 (−0.4)"]].map(([k, v]) => <div key={k} className="rounded-xl bg-surface p-3"><p className="type-label text-ink-faint">{k}</p><p className="tnum mt-1.5 font-display text-[17px] font-bold text-ink">{v}</p></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">By section</p>
            <div className="mt-2 grid grid-cols-3 gap-2.5">{[["VALR", 58, "bg-teal"], ["DM", 71, "bg-gold"], ["QA & DI", 36, "bg-oxblood"]].map(([k, v, c]) => <div key={k as string} className="rounded-lg bg-surface p-2.5"><p className="text-[11px] text-ink-muted">{k}</p><div className="mt-1.5 h-1.5 rounded-full bg-line-soft"><div className={clsx("h-1.5 rounded-full", c as string)} style={{ width: `${v}%` }} /></div></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">General Knowledge, scored apart</p>
            <p className="mt-1 text-[12.5px] text-ink-2"><b className="tnum">13 / 20</b> · not in your Part 1 score</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function XatHow() {
  const icons = [ListChecks, MonitorPlay, BarChart3, FileText];
  return (
    <section aria-labelledby="xat-how" className="rounded-3xl border border-line bg-card px-6 py-10 shadow-card sm:px-10">
      <Reveal className="mx-auto max-w-[620px] text-center"><p className="type-eyebrow text-oxblood">How it works</p><h2 id="xat-how" className="type-display mt-3 text-ink">From buying to knowing what to fix</h2></Reveal>
      <ol className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {XAT_STEPS.map((s, i) => { const Icon = icons[i]; return (
          <Reveal key={s.title} as="li" delay={i * 70} className="flex flex-col items-center text-center"><span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><Icon className="size-5" aria-hidden /><span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-oxblood shadow-xs">{i + 1}</span></span><h3 className="mt-4 text-[14.5px] font-bold text-ink">{s.title}</h3><p className="mt-1.5 text-[12.5px] leading-[1.6] text-ink-muted">{s.body}</p></Reveal>
        ); })}
      </ol>
    </section>
  );
}

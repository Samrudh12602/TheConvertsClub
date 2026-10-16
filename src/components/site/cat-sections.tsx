import clsx from "clsx";
import { ArrowRight, BarChart3, Check, Clock, FileText, Gauge, Layers, ListChecks, Lock, MonitorPlay, ShieldCheck, Sparkles, Target, Timer, TrendingDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { PackCard } from "@/components/site/snap-sections";
import { buyHref } from "@/components/site/price";
import { BUNDLE_COUNT, CAT_FACTS, CAT_SERIES_TOTAL, SNAP_SERIES_COUNT, TRIPLE_COUNT, XAT_SERIES_TOTAL } from "@/lib/cat";
import { CAT_STEPS } from "@/lib/cat-content";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

export interface CatProducts { pack: CatalogProduct | null; bundle: CatalogProduct | null; triple?: CatalogProduct | null }
const rupees = (p: CatalogProduct) => formatPaise(priceView(p).payablePaise);
const mrp = (p: CatalogProduct) => (p.mrpPaise ? formatPaise(p.mrpPaise) : null);

/** A drawn miniature of the CAT exam screen: three timed sections and a type-in answer. Decorative. */
export function CatExamPreview() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-[#cfd6de] bg-white text-[#222] shadow-pop" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className="flex items-center justify-between bg-[#2f2f2f] px-3 py-2 text-[10.5px]"><span className="font-semibold text-[#e8e07a]">CAT 2026 Mock</span><span className="text-white/80">Tools ▾ · Accessibility</span></div>
      <div className="flex items-center justify-between border-b border-[#ddd] px-3 py-1 text-[9.5px] font-semibold text-[#444]"><span>Section 2 of 3</span><span className="text-[#d9261c]">Section time left : 31:48</span></div>
      <div className="flex border-b border-[#ddd] text-[10px] font-semibold"><span className="bg-[#f1f1f1] px-3 py-1.5 text-[#9a9a9a]">VARC · closed</span><span className="bg-[#2f6aa6] px-3 py-1.5 text-white">DILR</span><span className="bg-[#f1f1f1] px-3 py-1.5 text-[#9a9a9a]">QA</span></div>
      <div className="p-3">
        <p className="text-[9.5px] font-bold text-[#b8431a]">Question Type: TITA</p>
        <p className="mt-2 text-[11px] font-bold">Question No. 25.</p>
        <p className="mt-1.5 text-[10px] leading-[1.5]">How many units (in thousands) of brand R were sold in Indore?</p>
        <div className="mt-2.5 flex items-center gap-2"><span className="rounded border border-[#999] px-3 py-1.5 text-[12px] font-semibold tracking-wide">8</span><span className="text-[9px] text-[#666]">type the answer</span></div>
        <div className="mt-2.5 inline-grid grid-cols-6 gap-1">{["7", "8", "9", "4", "5", "6"].map((k) => <span key={k} className="flex h-5 w-6 items-center justify-center rounded border border-[#bbb] bg-[#f4f4f4] text-[9px] font-semibold">{k}</span>)}</div>
      </div>
    </div>
  );
}

export function CatHero({ p }: { p: CatProducts }) {
  const stats = [[String(CAT_FACTS.questions), "questions"], ["120 min", "3 timed sections"], ["+3 / −1", "MCQ; TITA +3 / 0"], [String(CAT_FACTS.marks), "marks, like the real CAT"], ["PDF", "analysis, with solutions"]] as const;
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-hero shadow-lift">
      <span aria-hidden className="absolute -left-24 top-24 size-72 rounded-full bg-oxblood/10 blur-3xl" />
      <span aria-hidden className="absolute -right-20 -top-16 size-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-oxblood-line bg-white/80 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-oxblood shadow-xs backdrop-blur"><Sparkles className="size-3.5" aria-hidden />CAT 2026 mocks · new</span>
          <h1 className="type-display mt-5 text-ink sm:text-[54px] sm:leading-[1.03]">Sit the mock the way <span className="bg-gradient-to-r from-oxblood via-[#b4414f] to-gold bg-clip-text text-transparent">CAT is sat</span>.</h1>
          <p className="mt-5 max-w-[52ch] text-pretty text-[16px] leading-[1.7] text-ink-muted">Three sections of 40 minutes that switch by themselves, MCQs and type-in answers, and the real marking. When you submit you get your analysis: where the marks went, what kind of mistakes cost you, and a worked solution for every question.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {p.pack && <ButtonLink href={buyHref(p.pack)} size="lg" className="px-6" data-track="cat_hero_pack">{CAT_SERIES_TOTAL} CAT mocks · {rupees(p.pack)} {mrp(p.pack) && <s className="font-normal opacity-70">{mrp(p.pack)}</s>} <ArrowRight className="size-4" /></ButtonLink>}
            {p.bundle && <ButtonLink href={buyHref(p.bundle)} variant="secondary" size="lg" className="px-5" data-track="cat_hero_bundle">SNAP + CAT: {BUNDLE_COUNT} mocks · {rupees(p.bundle)}</ButtonLink>}
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-ink-2">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Marks, accuracy, topics"], [FileText, "Detailed PDF analysis"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[500px] sm:pt-6 lg:max-w-none">
          <div className="sm:rotate-[1.5deg] sm:transition-transform sm:duration-500 sm:hover:rotate-0"><CatExamPreview /></div>
          <div aria-hidden className="absolute -left-3 -top-2 z-10 hidden w-[170px] animate-float-slow rounded-2xl border border-line bg-white p-3 shadow-lift sm:block">
            <p className="type-label text-ink-faint">Auto switch</p>
            <div className="mt-2 flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Timer className="size-4" /></span><p className="text-[12px] font-bold leading-[1.3] text-ink">VARC → DILR → QA when 40:00 runs out</p></div>
          </div>
        </div>
      </div>
      <dl className="relative grid grid-cols-2 border-t border-line bg-white/60 backdrop-blur sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([v, l]) => <div key={l} className="border-line px-5 py-4 text-center odd:max-sm:border-r lg:border-r lg:last:border-r-0"><dt className="sr-only">{l}</dt><dd className="font-display text-[20px] font-bold leading-none text-ink">{v}<span className="mt-1.5 block text-[11px] font-medium text-ink-muted">{l}</span></dd></div>)}
      </dl>
    </section>
  );
}

export function CatPattern() {
  return (
    <section aria-labelledby="cat-pattern" className="rounded-3xl border border-line bg-card px-6 py-10 shadow-card sm:px-10">
      <Reveal className="mx-auto max-w-[620px] text-center"><p className="type-eyebrow text-oxblood">The pattern</p><h2 id="cat-pattern" className="type-display mt-3 text-ink">The exact CAT shape, section by section</h2></Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {CAT_FACTS.sections.map((s, i) => (
          <Reveal key={s.short} delay={i * 70} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-xl bg-brand font-display text-[13px] font-bold text-white">{s.short}</span><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[11px] font-semibold text-gold-deep">Section {i + 1} · 40 min</span></div>
            <h3 className="mt-3 text-[15px] font-bold text-ink">{s.name}</h3>
            <p className="tnum mt-1 font-display text-[28px] font-bold leading-none text-ink">{s.questions}<span className="ml-1.5 text-[13px] font-medium text-ink-muted">questions · {s.questions * 3} marks</span></p>
          </Reveal>
        ))}
      </div>
      <ul className="mt-6 grid gap-3 text-[13px] leading-[1.6] text-ink-2 sm:grid-cols-3">
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>MCQ:</b> +3 for right, −1 for wrong, 0 if left blank.</span></li>
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>TITA</b> (type in the answer): +3 for right and <b>no negative marking</b>.</span></li>
        <li className="flex gap-2.5"><Check className="mt-0.5 size-4 flex-none text-teal" aria-hidden /><span><b>Auto switch:</b> a closed section can&apos;t be reopened and the next can&apos;t start early.</span></li>
      </ul>
    </section>
  );
}

export function CatFeatures() {
  const items = [
    [MonitorPlay, "The real screen", "Section tabs, question palette, mark for review, an on-screen number pad for type-in answers and a countdown, the layout you'll see on exam day."],
    [Layers, "Sections that switch by themselves", "40 minutes each for VARC, DILR and QA. When time is up the next section opens and the last one closes for good, like the real CAT."],
    [Lock, "A fair clock", "Time is kept on our server. Refreshing or closing the tab doesn't buy you extra minutes."],
    [TrendingDown, "Why you lost marks", "Every miss is sorted: careless, concept gap, too slow, or never reached, so you fix the right thing."],
    [BarChart3, "Section and topic results", "See which sections and topics cost you, and how your time compared to an even pace."],
    [FileText, "A PDF to keep", "A detailed report with all 68 worked solutions, with the traps in the wrong options explained."],
  ] as const;
  return (
    <section aria-labelledby="cat-feat" className="relative overflow-hidden rounded-3xl bg-night px-6 py-12 text-surface shadow-lift ring-1 ring-white/10 sm:px-10 sm:py-14">
      <span aria-hidden className="absolute -left-16 -top-20 size-64 rounded-full bg-oxblood/40 blur-3xl" />
      <span aria-hidden className="absolute -bottom-24 right-0 size-72 rounded-full bg-gold/15 blur-3xl" />
      <Reveal className="relative mx-auto max-w-[640px] text-center"><p className="type-eyebrow text-gold">Why these mocks</p><h2 id="cat-feat" className="mt-3 font-display text-[30px] font-bold leading-[1.12] sm:text-[36px]">Practice that behaves like the real thing.</h2></Reveal>
      <ul className="relative mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([Icon, t, b], i) => (
          <Reveal key={t} as="li" delay={i * 60} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.07]"><span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-gold"><Icon className="size-5" aria-hidden /></span><h3 className="mt-3 text-[15px] font-bold">{t}</h3><p className="mt-1.5 text-[13px] leading-[1.65] text-dark-soft">{b}</p></Reveal>
        ))}
      </ul>
    </section>
  );
}

export function CatPacks({ p }: { p: CatProducts }) {
  if (!p.pack && !p.bundle && !p.triple) return null;
  const per = (x: CatalogProduct, n: number) => `${formatPaise(Math.round(priceView(x).payablePaise / n))} a mock`;
  return (
    <section id="packs" aria-labelledby="cat-packs" className="scroll-mt-24">
      <Reveal className="mb-5 max-w-[640px]"><p className="type-eyebrow text-oxblood">Pick your pack</p><h2 id="cat-packs" className="type-display mt-3 text-ink">{CAT_SERIES_TOTAL} CAT mocks, or bundle them with SNAP and XAT.</h2></Reveal>
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))" }}>
        {p.pack && <Reveal><PackCard product={p.pack} label="CAT" tone="light" perMock={per(p.pack, CAT_SERIES_TOTAL)} bullets={[`${CAT_SERIES_TOTAL} full-length CAT mocks, 68 questions each`, "Three timed sections, MCQ and type-in answers", "Instant analysis, solutions and a PDF for each", "Section, topic and time breakdown"]} note="Mocks open one after another; your credits work on any live mock." /></Reveal>}
        {p.bundle && <Reveal delay={80}><PackCard product={p.bundle} label={`${BUNDLE_COUNT} mocks`} tone="light" perMock={per(p.bundle, BUNDLE_COUNT)} bullets={[`${SNAP_SERIES_COUNT} SNAP mocks and ${CAT_SERIES_TOTAL} CAT mocks`, "The real screen for both exams", "Instant analysis, solutions and a PDF for each", "SNAP and CAT credits kept separate"]} note="For anyone sitting both exams." /></Reveal>}
        {p.triple && <Reveal delay={160}><PackCard product={p.triple} label={`Best value · ${TRIPLE_COUNT} mocks`} tone="dark" perMock={per(p.triple, TRIPLE_COUNT)} bullets={[`SNAP ${SNAP_SERIES_COUNT} · CAT ${CAT_SERIES_TOTAL} · XAT ${XAT_SERIES_TOTAL}`, "XAT mocks open in your account as soon as they are released", "Instant analysis, solutions and a PDF for each", "All three exams, one price"]} note="XAT mocks are coming soon." /></Reveal>}
      </div>
    </section>
  );
}

export function CatAnalysisShowcase() {
  const items = [[Gauge, "Score out of 204, accuracy and attempt rate"], [BarChart3, "VARC, DILR and QA results, and topic by topic"], [TrendingDown, "What went wrong: careless, concept gap, time lost, never reached"], [Clock, "Time on every question against an even pace"], [ListChecks, "A worked solution for all 68 questions"], [FileText, "A detailed PDF, stamped with your name"]] as const;
  return (
    <section aria-labelledby="cat-analysis" className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <Reveal><p className="type-eyebrow text-oxblood">The analysis</p><h2 id="cat-analysis" className="type-display mt-3 text-ink">Not just a score. A list of what to fix.</h2><p className="mt-3 max-w-[50ch] text-[15px] leading-[1.7] text-ink-muted">A mock is only worth the time you spend learning from it. Every attempt ends with a breakdown built to show exactly where your marks went, by section.</p>
        <ul className="mt-5 flex flex-col gap-3">{items.map(([Icon, t]) => <li key={t} className="flex items-start gap-3 text-[13.5px] leading-[1.55] text-ink-2"><span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}</ul></Reveal>
      <Reveal delay={100}>
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-lift" aria-label="Sample analysis">
          <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
          <div className="p-5">
            <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample analysis</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">{[["Score", "96 / 204"], ["Accuracy", "68%"], ["Attempted", "52 / 68"]].map(([k, v]) => <div key={k} className="rounded-xl bg-surface p-3"><p className="type-label text-ink-faint">{k}</p><p className="tnum mt-1.5 font-display text-[17px] font-bold text-ink">{v}</p></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">By section</p>
            <div className="mt-2 grid grid-cols-3 gap-2.5">{[["VARC", 64, "bg-teal"], ["DILR", 38, "bg-oxblood"], ["QA", 52, "bg-gold"]].map(([k, v, c]) => <div key={k as string} className="rounded-lg bg-surface p-2.5"><p className="text-[11px] text-ink-muted">{k}</p><div className="mt-1.5 h-1.5 rounded-full bg-line-soft"><div className={clsx("h-1.5 rounded-full", c as string)} style={{ width: `${v}%` }} /></div></div>)}</div>
            <p className="mt-4 text-[12.5px] font-semibold text-ink">What went wrong</p>
            <div className="mt-2 flex flex-col gap-1.5">{[["Rushed and wrong", 5, "w-[40%]"], ["Long time, still wrong", 4, "w-[32%]"], ["Never reached", 8, "w-[64%]"]].map(([k, n, w]) => <div key={k as string}><div className="flex justify-between text-[11.5px] text-ink-2"><span>{k}</span><span className="tnum font-semibold">{n}</span></div><div className="mt-1 h-1.5 rounded-full bg-line-soft"><div className={clsx("h-1.5 rounded-full bg-oxblood/70", w as string)} /></div></div>)}</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function CatHow() {
  const icons = [ListChecks, MonitorPlay, BarChart3, FileText];
  return (
    <section aria-labelledby="cat-how" className="rounded-3xl border border-line bg-card px-6 py-10 shadow-card sm:px-10">
      <Reveal className="mx-auto max-w-[620px] text-center"><p className="type-eyebrow text-oxblood">How it works</p><h2 id="cat-how" className="type-display mt-3 text-ink">From buying to knowing what to fix</h2></Reveal>
      <ol className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {CAT_STEPS.map((s, i) => { const Icon = icons[i]; return (
          <Reveal key={s.title} as="li" delay={i * 70} className="flex flex-col items-center text-center"><span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-glow"><Icon className="size-5" aria-hidden /><span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-oxblood shadow-xs">{i + 1}</span></span><h3 className="mt-4 text-[14.5px] font-bold text-ink">{s.title}</h3><p className="mt-1.5 text-[12.5px] leading-[1.6] text-ink-muted">{s.body}</p></Reveal>
        ); })}
      </ol>
    </section>
  );
}

/**
 * The front-page marketing for the bundles: CAT + SNAP, and the SNAP + CAT + XAT pack (XAT mocks coming soon). Shown on the home page
 * under the SNAP packs.
 */
export function CatBundleBand({ p }: { p: CatProducts }) {
  if (!p.bundle && !p.pack && !p.triple) return null;
  return (
    <Reveal>
      <section aria-labelledby="cat-bundle" className="relative overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-white/10 sm:p-9">
        <span aria-hidden className="absolute -right-14 -top-14 size-60 rounded-full bg-oxblood/45 blur-3xl" />
        <span aria-hidden className="absolute -bottom-20 left-1/3 size-56 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="type-eyebrow text-gold">CAT 2026 · SNAP 2026 · XAT coming soon</p>
            <h2 id="cat-bundle" className="mt-2 font-display text-[28px] font-bold leading-[1.12] sm:text-[34px]">Sitting more than one exam? Take them together.</h2>
            <p className="mt-3 max-w-[54ch] text-[14px] leading-[1.7] text-dark-soft">{CAT_SERIES_TOTAL} CAT mocks in three auto-switching sections of 40 minutes, {SNAP_SERIES_COUNT} SNAP mocks on the real SNAP screen, and {XAT_SERIES_TOTAL} XAT mocks (with the Decision Making section) on the way. Every one ends with the analysis of what went wrong.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {p.triple && <ButtonLink href={buyHref(p.triple)} variant="onDark" size="lg" data-track="cat_band_triple">Get all three · {rupees(p.triple)} <ArrowRight className="size-4" /></ButtonLink>}
              <ButtonLink href="/cat-mocks" variant="secondary" size="lg" className="border-white/20 bg-white/10 text-surface hover:bg-white/15 hover:text-surface" data-track="cat_band_open">See the CAT mocks</ButtonLink>
            </div>
          </div>
          <div className="grid gap-3">
            {p.triple && <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-gold/40"><p className="type-label text-gold">SNAP + CAT + XAT · {TRIPLE_COUNT} mocks</p><p className="tnum mt-1.5 font-display text-[38px] font-bold leading-none">{rupees(p.triple)}</p><p className="mt-1.5 text-[12px] text-dark-soft">{mrp(p.triple) ? <><s>{mrp(p.triple)}</s> separately · </> : null}{formatPaise(Math.round(priceView(p.triple).payablePaise / TRIPLE_COUNT))} a mock</p></div>}
            {p.bundle && <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10"><p className="type-label text-dark-muted">SNAP + CAT · {BUNDLE_COUNT} mocks</p><p className="tnum mt-1.5 font-display text-[30px] font-bold leading-none">{rupees(p.bundle)}</p><p className="mt-1.5 text-[12px] text-dark-soft">{mrp(p.bundle) ? <><s>{mrp(p.bundle)}</s> · </> : null}{formatPaise(Math.round(priceView(p.bundle).payablePaise / BUNDLE_COUNT))} a mock</p></div>}
            {p.pack && <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10"><p className="type-label text-dark-muted">{CAT_SERIES_TOTAL} CAT mocks only</p><p className="tnum mt-1.5 font-display text-[26px] font-bold leading-none">{rupees(p.pack)}</p><p className="mt-1.5 text-[12px] text-dark-soft">{mrp(p.pack) ? <><s>{mrp(p.pack)}</s> · </> : null}{formatPaise(Math.round(priceView(p.pack).payablePaise / CAT_SERIES_TOTAL))} a mock</p></div>}
          </div>
        </div>
      </section>
    </Reveal>
  );
}

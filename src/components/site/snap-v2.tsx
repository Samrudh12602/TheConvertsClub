import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, BarChart3, Clock, FileText, Gift, Lock, ListChecks, MonitorPlay, ShieldCheck, Sparkles, Target, TrendingDown } from "lucide-react";
import { AnalysisDash } from "@/components/fx/analysis-dash";
import { HeroScene } from "@/components/fx/hero-scene";
import { HeroStage } from "@/components/fx/hero-stage";
import { Words } from "@/components/fx/hero";
import { Magnetic } from "@/components/fx/magnetic";
import { PackPicker, type PackOption } from "@/components/fx/pack-picker";
import { Particles } from "@/components/fx/particles";
import { RevealWords } from "@/components/fx/reveal-words";
import { SectionStack } from "@/components/fx/section-stack";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Head } from "@/components/site/home-v2";
import { Price, buyHref } from "@/components/site/price";
import type { CatalogueMock, SnapProducts } from "@/components/site/snap-sections";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { fmtWhen } from "@/lib/format";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";
import { SNAP_SECTIONS, SNAP_STEPS } from "@/lib/snap-content";

/** The free test mock of one exam, as a dark glass band between the hero and the packs. Needs a free account and nothing else. */
export function FreeBandDark({ exam, facts, signedInStudent, href }: { exam: string; facts: readonly string[]; signedInStudent: boolean; href: string }) {
  return (
    <Reveal>
      <section aria-labelledby={`free-${exam}`} className="beam glass-dark relative overflow-hidden rounded-[28px] p-6 ring-1 ring-gold/30 sm:p-8">
        <span aria-hidden className="absolute -left-10 -top-10 size-44 rounded-full bg-gold/25 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="flex size-16 flex-none items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)]"><Gift className="size-8" aria-hidden /></span>
          <div className="min-w-[240px] flex-[1_1_360px]">
            <p className="type-eyebrow text-gold">Free test mock</p>
            <h2 id={`free-${exam}`} className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] text-surface sm:text-[32px]">Try a full {exam} mock before you pay for anything.</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] font-medium text-dark-text">{facts.map((f) => <li key={f} className="flex items-center gap-2"><span aria-hidden className="size-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(227,179,90,0.9)]" />{f}</li>)}</ul>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <Magnetic><Link href={href} data-track={`free_test_${exam.toLowerCase()}`} className="inline-flex min-h-[54px] items-center gap-2 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[16px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_12px_34px_rgba(201,143,42,0.4)] ring-1 ring-white/30 hover:no-underline hover:brightness-105">{signedInStudent ? "Open my test mock" : "Take it free"}<ArrowRight className="size-5" aria-hidden /></Link></Magnetic>
            <p className="text-[11.5px] text-dark-muted">{signedInStudent ? "It is in your mocks." : "Needs a free account. No card, no payment."}</p>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export function SnapHeroV2({ freeHref }: { freeHref: string }) {
  const stats = [["60", "questions"], ["60 min", "on a server clock"], ["+1 / −0.25", "real marking"], ["4", "sections, like SNAP"], ["PDF", "analysis, with solutions"]] as const;
  return (
    <HeroStage id="top" className="relative isolate overflow-hidden bg-night text-surface">
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[560px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[320px] max-sm:blur-[60px]" />
      <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[520px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      <Particles className="pointer-events-none absolute inset-0 -z-10 size-full" />
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-6 px-5 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.02fr] lg:gap-10 lg:pb-16">
        <div className="min-w-0">
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[11.5px] font-semibold leading-none text-gold"><span aria-hidden className="relative flex size-2"><span className="absolute inline-flex size-2 animate-ring rounded-full bg-teal/60" /><span className="relative inline-flex size-2 rounded-full bg-teal" /></span>SNAP 2026 · full-length computer-based mocks</span>
          <h1 className="mt-6 font-display text-[36px] font-bold leading-[1.05] tracking-[-0.01em] text-surface sm:text-[54px]">
            <Words text="Sit the mock on the" /><Words text="real SNAP screen." from={5} className="bg-gradient-to-r from-[#f0c87a] via-[#e3b35a] to-[#d98a93] bg-clip-text text-transparent" /><Words text="Then see exactly what went wrong." from={8} />
          </h1>
          <p className="mt-6 max-w-[52ch] animate-fade-up text-pretty text-[16.5px] leading-[1.7] text-dark-body [animation-delay:600ms]">Sections, a question palette, review flags and negative marking, just like the exam. The moment you submit you get your analysis: where you lost marks, careless or concept, and a worked solution for every question.</p>
          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-4 [animation-delay:700ms]">
            <Magnetic><Link href={freeHref} data-track="snap_hero_test" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">Take the free test mock</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></Link></Magnetic>
            <Magnetic strength={0.2}><ButtonLink href="#packs" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="snap_hero_packs">See the packs</ButtonLink></Magnetic>
          </div>
          <ul className="mt-8 flex animate-fade-up flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-dark-soft [animation-delay:800ms]">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Marks, accuracy, topics"], [FileText, "Detailed PDF analysis"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-gold"><Icon className="size-3.5" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <HeroScene />
      </div>
      <dl className="relative mx-auto grid max-w-[1180px] grid-cols-2 gap-px overflow-hidden border-t border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-5 [&>div]:bg-[#0f0c09]/80">
        {stats.map(([v, l]) => <div key={l} className="px-5 py-5 text-center"><dt className="sr-only">{l}</dt><dd className="bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[24px] font-extrabold leading-none text-transparent">{v}<span className="mt-1.5 block bg-none font-sans text-[11.5px] font-medium text-dark-muted [-webkit-text-fill-color:currentColor]">{l}</span></dd></div>)}
      </dl>
    </HeroStage>
  );
}

/** The paper, layer by layer. */
export function SnapPaper() {
  return (
    <section id="paper" aria-labelledby="paper-title" className="scroll-mt-24">
      <Head eyebrow="The paper" id="paper-title" title="Four sections. *One* clock." body="Every mock follows the same pattern as the exam. Point at a section to see how much of the paper it is." />
      <SectionStack sections={SNAP_SECTIONS} minutes={60} marking="+1 / −0.25 / 0" />
    </section>
  );
}

export function SnapWhy() {
  const items = [
    [MonitorPlay, "The real screen", "Section tabs, question palette, mark for review, clear response and a countdown: the layout you'll see on exam day."],
    [Lock, "A fair clock", "Time is kept on our server. Refreshing or closing the tab doesn't buy you extra minutes."],
    [ListChecks, "Real marking", "+1 for a right answer, −0.25 for a wrong one, nothing for a skip. Your score is what the exam would give."],
    [TrendingDown, "Why you lost marks", "Every miss is sorted: careless, concept gap, too slow, or never reached, so you fix the right thing."],
    [BarChart3, "Topic-level results", "See which topics and sections cost you, and how your time compared to an even pace."],
    [FileText, "A PDF to keep", "A detailed report with all 60 worked solutions, stamped with your name, for revision."],
  ] as const;
  return (
    <section aria-labelledby="snap-feat">
      <Head eyebrow="Why these mocks" id="snap-feat" title="Practice that feels like the exam, *and teaches you after it.*" center />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([Icon, t, b], i) => (
          <Reveal key={t} as="li" delay={i * 70} className="h-full"><Tilt3D className="h-full"><div className="glass-dark h-full rounded-3xl p-6 ring-1 ring-white/10"><span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><Icon className="size-6" aria-hidden /></span><h3 className="mt-5 font-display text-[19px] font-bold text-surface">{t}</h3><p className="mt-2 text-[13.5px] leading-[1.65] text-dark-soft">{b}</p></div></Tilt3D></Reveal>
        ))}
      </ul>
    </section>
  );
}

export function SnapPacksV2({ p }: { p: SnapProducts }) {
  if (!p.five && !p.ten) return null;
  const per = (x: CatalogProduct | null, n: number) => (x ? `${formatPaise(Math.round(priceView(x).payablePaise / n))} a mock` : undefined);
  const saving = p.five && p.ten ? priceView(p.five).payablePaise * 2 - priceView(p.ten).payablePaise : 0;
  const options: PackOption[] = [];
  if (p.five) options.push({ key: "five", mocks: 5, label: "", title: "SNAP 5-pack", subtitle: "5 full-length mocks", href: buyHref(p.five), track: `snap_buy_${p.five.slug}`, price: <Price product={p.five} className="text-[34px]" strikeClassName="text-dark-muted" onDark />, per: per(p.five, 5), bullets: ["Use them on any live mock, in any order", "Instant analysis and a PDF for each", "Section, topic and time analysis", "What-went-wrong breakdown after every mock"] });
  if (p.ten) options.push({ key: "ten", mocks: 10, label: "Best value", title: "SNAP 10-pack", subtitle: "10 full-length mocks", href: buyHref(p.ten), track: `snap_buy_${p.ten.slug}`, price: <Price product={p.ten} className="text-[34px]" strikeClassName="text-dark-muted" onDark />, per: `${per(p.ten, 10) ?? ""}${saving > 0 ? ` · saves ${formatPaise(saving)} over two 5-packs` : ""}`, bullets: ["Everything in the 5-pack, twice the practice", "Track your score and weak topics across mocks", "Best price for the full run"], note: "Mocks open one after another; see the list below for what's live." });
  return (
    <section id="packs" aria-labelledby="packs-title" className="scroll-mt-24">
      <Head eyebrow="Pick your pack" id="packs-title" title="Start with one. *Add more* when you're convinced." center />
      <PackPicker options={options} />
    </section>
  );
}

/** Four numbered steps in glass cards joined by a running line. */
export function StepsDark({ id, steps, eyebrow = "How it works", title = "From buying to *knowing what to fix*" }: { id: string; steps: readonly { title: string; body: string }[]; eyebrow?: string; title?: string }) {
  const icons = [ListChecks, MonitorPlay, BarChart3, FileText];
  return (
    <section aria-labelledby={id}>
      <Head eyebrow={eyebrow} id={id} title={title} center />
      <ol className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <span aria-hidden className="anim-line-run absolute left-[12%] right-[12%] top-[52px] hidden h-px lg:block" />
        {steps.map((s, i) => { const Icon = icons[i % icons.length]; return (
          <Reveal key={s.title} as="li" delay={i * 90} className="h-full"><div className="glass-dark relative h-full rounded-3xl p-6 text-center ring-1 ring-white/10"><span className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)]"><Icon className="size-6" aria-hidden /><span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-[#16130F] text-[11px] font-extrabold text-gold ring-1 ring-gold/50">{i + 1}</span></span><h3 className="mt-5 font-display text-[18px] font-bold text-surface">{s.title}</h3><p className="mx-auto mt-2 max-w-[26ch] text-[13px] leading-[1.6] text-dark-soft">{s.body}</p></div></Reveal>
        ); })}
      </ol>
    </section>
  );
}

export function SnapHowV2() {
  return <StepsDark id="snap-how" steps={SNAP_STEPS} />;
}

/** A grid of reasons, as tilting glass cards. */
export function FeatureGridDark({ id, eyebrow, title, items }: { id: string; eyebrow: string; title: string; items: readonly (readonly [React.ComponentType<{ className?: string }>, string, string])[] }) {
  return (
    <section aria-labelledby={id}>
      <Head eyebrow={eyebrow} id={id} title={title} center />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([Icon, t, b], i) => (
          <Reveal key={t} as="li" delay={i * 70} className="h-full"><Tilt3D className="h-full"><div className="glass-dark h-full rounded-3xl p-6 ring-1 ring-white/10"><span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><Icon className="size-6" aria-hidden /></span><h3 className="mt-5 font-display text-[19px] font-bold text-surface">{t}</h3><p className="mt-2 text-[13.5px] leading-[1.65] text-dark-soft">{b}</p></div></Tilt3D></Reveal>
        ))}
      </ul>
    </section>
  );
}

export function SnapAnalysisV2() {
  const items = [[BarChart3, "Score, accuracy and attempt rate"], [BarChart3, "Section-wise and topic-wise results"], [TrendingDown, "What went wrong: careless, concept gap, time lost, never reached"], [Clock, "Time spent on every question against an even pace"], [ListChecks, "A worked solution for all 60 questions"], [FileText, "A detailed PDF, stamped with your name"]] as const;
  return (
    <section aria-labelledby="snap-analysis" className="relative grid items-center gap-12 lg:grid-cols-2">
      <div>
        <Reveal><p className="type-eyebrow text-gold">The analysis</p></Reveal>
        <RevealWords id="snap-analysis" text="Not just a score. A list of *what to fix.*" className="mt-4 font-display text-[34px] font-bold leading-[1.06] tracking-[-0.01em] text-surface sm:text-[46px]" />
        <Reveal delay={150}><p className="mt-4 max-w-[50ch] text-[16px] leading-[1.7] text-dark-body">A mock is only worth the time you spend learning from it. Every attempt ends with a breakdown built to show where your marks went.</p></Reveal>
        <ul className="mt-7 flex flex-col gap-3.5">{items.map(([Icon, t], i) => <Reveal key={t} as="li" delay={200 + i * 70} className="flex items-start gap-3.5 text-[14.5px] leading-[1.55] text-dark-text"><span className="mt-0.5 flex size-8 flex-none items-center justify-center rounded-xl bg-gold/15 text-gold ring-1 ring-gold/30"><Icon className="size-4" aria-hidden /></span>{t}</Reveal>)}</ul>
      </div>
      <Reveal delay={120} className="relative">
        <span aria-hidden className="absolute inset-x-6 -inset-y-6 -z-10 rounded-full bg-gradient-to-br from-oxblood/50 to-gold/30 blur-[90px]" />
        <Tilt3D max={5}><AnalysisDash /></Tilt3D>
      </Reveal>
    </section>
  );
}

/** `planned`: how many mocks the packs on sale promise in total; the spots not yet released are shown as locked. 0 shows none. */
export function SnapCatalogueV2({ mocks, planned = 0 }: { mocks: CatalogueMock[]; planned?: number }) {
  if (mocks.length === 0) return null;
  const slots = Math.max(0, planned - mocks.filter((m) => !m.isTest).length);
  const live = mocks.filter((m) => m.released).length;
  return (
    <section aria-labelledby="snap-list">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div><Reveal><p className="type-eyebrow text-gold">The mocks</p></Reveal><RevealWords id="snap-list" text="What's live and *what's next*" className="mt-4 font-display text-[34px] font-bold leading-[1.06] text-surface sm:text-[46px]" /></div>
        <p className="text-[13px] font-medium text-dark-soft"><span className="font-bold text-teal-line">{live} live</span> · more opening before the December exam</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mocks.map((m, i) => (
          <Reveal key={m.id} as="li" delay={(i % 6) * 60}>
            <div className={clsx("glass-dark relative flex items-center gap-4 rounded-2xl p-4 ring-1", m.released ? "beam beam-teal ring-teal/40" : "ring-white/10")}>
              <span className={clsx("relative flex size-12 flex-none items-center justify-center rounded-xl", m.released ? "bg-teal/25 text-teal-line" : "bg-white/[0.07] text-dark-muted")}>{m.released && <span aria-hidden className="anim-pulse-soft absolute inset-0 rounded-xl ring-1 ring-teal/60" />}<FileText className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] font-semibold text-surface">{m.title}</span><span className="block text-[12px] text-dark-muted">{m.questions} questions · {m.durationMin} min</span></span>
              <span className={clsx("flex-none rounded-full px-2.5 py-1 text-[11px] font-semibold", m.released ? "bg-teal/25 text-teal-line" : "bg-white/10 text-dark-soft")}>{m.released ? "Live" : m.releaseAt ? `Opens ${fmtWhen(m.releaseAt)}` : "Coming soon"}</span>
            </div>
          </Reveal>
        ))}
        {Array.from({ length: slots }, (_, i) => (
          <li key={`slot-${i}`} aria-hidden className="flex items-center gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-4"><span className="flex size-12 flex-none items-center justify-center rounded-xl bg-white/[0.06] text-dark-muted"><Lock className="size-4" /></span><span className="min-w-0 flex-1"><span className="block text-[14.5px] font-semibold text-dark-soft">Mock {mocks.filter((m) => !m.isTest).length + i + 1}</span><span className="block text-[12px] text-dark-muted">60 questions · 60 min</span></span><span className="flex-none rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-dark-soft">Releasing soon</span></li>
        ))}
      </ul>
    </section>
  );
}

/** While interview prep is "coming soon": a short, honest teaser. */
export function GdpiTeaserV2() {
  return (
    <Reveal>
      <section aria-labelledby="gdpi-soon" className="beam glass-dark relative overflow-hidden rounded-[28px] p-6 ring-1 ring-white/10 sm:p-9">
        <span aria-hidden className="absolute -left-10 -top-12 size-48 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <div><span className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-gold ring-1 ring-gold/30"><Sparkles className="size-3.5" aria-hidden />Coming soon</span>
            <h2 id="gdpi-soon" className="mt-4 font-display text-[28px] font-bold leading-[1.1] text-surface sm:text-[36px]">After SNAP: GD and PI prep with last year&apos;s converts.</h2>
            <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.7] text-dark-body">Mock PIs, panel interviews, GD batches and WAT/SOP reviews from people who converted the same calls. It opens after the SNAP mocks. If you&apos;re already a student, everything you bought is still in your account.</p>
            <div className="mt-5 flex flex-wrap gap-3"><ButtonLink href="/contact" variant="secondary" className="border-white/20 bg-white/10 text-surface hover:bg-white/15 hover:text-surface">Ask us about it</ButtonLink><ButtonLink href="/login" variant="onDark">Already a student? Log in</ButtonLink></div></div>
          <div aria-hidden className="hidden rounded-2xl border border-dashed border-white/20 bg-white/[0.04] p-5 md:block"><ShieldCheck className="size-8 text-teal-line" /><p className="mt-3 text-[14px] font-semibold text-surface">Built by students who converted</p><p className="mt-1 text-[12.5px] leading-[1.6] text-dark-soft">The same people who&apos;ll sit your panel are the ones who wrote these mocks&apos; analysis notes.</p></div>
        </div>
      </section>
    </Reveal>
  );
}

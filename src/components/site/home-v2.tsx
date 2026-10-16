import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, BarChart3, Check, Compass, FileText, Gauge, GraduationCap, Layers, Lock, MessagesSquare, MonitorPlay, PhoneCall, ShieldCheck, Sparkles, Target, TrendingDown, Users, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { buyHref } from "@/components/site/price";
import { formatPaise } from "@/lib/money";
import { priceView, type CatalogProduct } from "@/lib/pricing";

export interface HomeData {
  snapTest: CatalogProduct | null; snapFive: CatalogProduct | null; snapTen: CatalogProduct | null;
  catPack: CatalogProduct | null; bundle: CatalogProduct | null;
  guidance: CatalogProduct | null; strategy: CatalogProduct | null;
  live: { snap: number; cat: number };
}
const rs = (p: CatalogProduct | null) => (p ? formatPaise(priceView(p).payablePaise) : "");
const was = (p: CatalogProduct | null) => (p?.mrpPaise ? formatPaise(p.mrpPaise) : null);

function Eyebrow({ children, tone = "oxblood" }: { children: React.ReactNode; tone?: "oxblood" | "gold" }) {
  return <p className={clsx("type-eyebrow", tone === "gold" ? "text-gold" : "text-oxblood")}>{children}</p>;
}

/** 1. The promise, and the whole journey at a glance. */
export function HomeHero({ d }: { d: HomeData }) {
  const steps = [
    { n: "1", icon: MonitorPlay, title: "Practice", sub: "CAT and SNAP mocks on the real exam screen", tag: "Live", live: true },
    { n: "2", icon: Compass, title: "Plan", sub: "One-to-one guidance and strategy calls on Zoom", tag: "Live", live: true },
    { n: "3", icon: GraduationCap, title: "Convert", sub: "GD, PI, WAT and SOP prep with people who converted", tag: "Opens after SNAP", live: false },
  ];
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-hero shadow-lift">
      <span aria-hidden className="absolute -left-24 top-24 size-72 rounded-full bg-oxblood/10 blur-3xl" />
      <span aria-hidden className="absolute -right-20 -top-16 size-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative grid items-center gap-12 px-6 py-10 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-oxblood-line bg-white/80 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-oxblood shadow-xs backdrop-blur"><Sparkles className="size-3.5" aria-hidden />MBA admissions, from the first mock to the final call</span>
          <h1 className="type-display mt-5 text-ink sm:text-[54px] sm:leading-[1.03]">Crack the exam. <span className="bg-gradient-to-r from-oxblood via-[#b4414f] to-gold bg-clip-text text-transparent">Plan the route.</span> Convert the call.</h1>
          <p className="mt-5 max-w-[54ch] text-pretty text-[16px] leading-[1.7] text-ink-muted">Mocks that behave like the real CAT and SNAP, with an analysis of exactly where your marks went. One-to-one guidance from people who have been through admissions. And interview prep with last year&apos;s converts, when you get there.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href="#practice" size="lg" className="px-6" data-track="home_start_mock">Start with a mock <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink href="/guidance" variant="secondary" size="lg" className="px-5" data-track="home_start_call">{d.guidance ? `Book a guidance call · ${rs(d.guidance)}` : "Book a guidance call"}</ButtonLink>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[12.5px] font-medium text-ink-2">
            {([[ShieldCheck, "Built by people who converted"], [Target, "Original papers, honest analysis"], [Video, "Real people on Zoom"]] as const).map(([Icon, t]) => <li key={t} className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><Icon className="size-4" aria-hidden /></span>{t}</li>)}
          </ul>
        </div>
        <ol className="relative mx-auto flex w-full max-w-[470px] flex-col gap-3 lg:max-w-none" aria-label="The journey">
          <span aria-hidden className="absolute bottom-10 left-[29px] top-10 w-px bg-gradient-to-b from-oxblood/40 via-gold/50 to-line" />
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className={clsx("relative flex items-center gap-4 rounded-2xl border p-4 shadow-card backdrop-blur", s.live ? "border-line bg-white/90" : "border-dashed border-line-strong bg-white/60", i === 1 && "sm:ml-6", i === 2 && "sm:ml-12")}>
                <span className={clsx("relative flex size-[46px] flex-none items-center justify-center rounded-xl", s.live ? "bg-brand text-white shadow-glow" : "bg-line-soft text-ink-faint")}><Icon className="size-5" aria-hidden /><span className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full bg-white text-[10px] font-bold text-oxblood shadow-xs">{s.n}</span></span>
                <span className="min-w-0 flex-1"><span className="block font-display text-[17px] font-bold leading-tight text-ink">{s.title}</span><span className="mt-0.5 block text-[12.5px] leading-[1.45] text-ink-muted">{s.sub}</span></span>
                <span className={clsx("flex-none rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none", s.live ? "bg-teal-tint text-teal" : "bg-gold-tint text-gold-deep")}>{s.tag}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** 2. Why it is worth trusting: four things that are true of every mock and call. */
export function HomeProof() {
  const items = [
    [MonitorPlay, "The real screen", "Section tabs, palette, review flags and a server-kept clock. CAT even switches sections by itself."],
    [TrendingDown, "Why you lost marks", "Careless, concept gap, too slow or never reached: sorted for you, not just a score."],
    [FileText, "Every question solved", "A worked solution for every question, with the traps in the wrong options explained."],
    [Users, "People who converted", "Guidance and interview prep from people who have sat the same panels."],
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

/** 3. Practice: CAT and SNAP given equal weight, then the bundle. */
export function HomePractice({ d }: { d: HomeData }) {
  return (
    <section id="practice" aria-labelledby="practice-title" className="scroll-mt-24">
      <Reveal className="mb-6 max-w-[640px]"><Eyebrow>Step 1 · Practice</Eyebrow><h2 id="practice-title" className="type-display mt-3 text-ink">Two exams. Real screens. Real marking.</h2><p className="mt-3 text-[15px] leading-[1.7] text-ink-muted">Pick the exam you are sitting. Each mock ends with the analysis that tells you what to fix before the next one.</p></Reveal>
      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-night p-6 text-surface shadow-lift ring-1 ring-white/10 sm:p-7">
            <span aria-hidden className="absolute -right-12 -top-12 size-48 rounded-full bg-oxblood/45 blur-3xl" />
            <div className="relative flex items-center justify-between"><span className="font-display text-[26px] font-bold">CAT 2026</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-gold">{d.live.cat} live · more coming</span></div>
            <p className="relative mt-1 text-[13px] text-dark-soft">68 questions · 120 minutes · 204 marks</p>
            <ul className="relative mt-5 flex flex-col gap-2.5 text-[13px] leading-[1.55] text-dark-text">
              {["Three sections of 40 minutes (VARC, DILR, QA) that switch by themselves, like the real CAT", "MCQs and type-in answers, +3 for right, −1 for a wrong MCQ, no negative on type-in", "Analysis by section and topic, and a worked solution for all 68 questions"].map((t) => <li key={t} className="flex items-start gap-2.5"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{t}</li>)}
            </ul>
            <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4">
              <div><p className="tnum font-display text-[34px] font-bold leading-none">{rs(d.catPack)} {was(d.catPack) && <s className="ml-1 text-[15px] font-medium text-dark-muted">{was(d.catPack)}</s>}</p><p className="mt-1 text-[12px] text-gold">10 CAT mocks{d.catPack ? ` · ${formatPaise(Math.round(priceView(d.catPack).payablePaise / 10))} a mock` : ""}</p></div>
              <div className="flex flex-wrap gap-2.5"><ButtonLink href="/cat-mocks" variant="onDark" data-track="home_cat_open">See the CAT mocks <ArrowRight className="size-4" /></ButtonLink></div>
            </div>
          </article>
        </Reveal>
        <Reveal delay={80} className="h-full">
          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between"><span className="font-display text-[26px] font-bold text-ink">SNAP 2026</span><span className="rounded-full bg-teal-tint px-2.5 py-1 text-[11px] font-semibold text-teal">{d.live.snap} live now</span></div>
            <p className="mt-1 text-[13px] text-ink-muted">60 questions · 60 minutes · 4 sections</p>
            <ul className="mt-5 flex flex-col gap-2.5"><Row>The real SNAP screen: question palette, review flags and a countdown on a server clock</Row><Row>+1 for a right answer, −0.25 for a wrong one, nothing for a skip</Row><Row>The same analysis and worked solutions, and a PDF to revise from</Row></ul>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
              <div><p className="tnum font-display text-[34px] font-bold leading-none text-ink">{rs(d.snapTest)} {was(d.snapTest) && <s className="ml-1 text-[15px] font-medium text-ink-faint">{was(d.snapTest)}</s>}</p><p className="mt-1 text-[12px] font-medium text-teal">Start with the test mock · packs of 5 and 10 from {rs(d.snapFive)}</p></div>
              <ButtonLink href="/mocks" variant="dark" data-track="home_snap_open">See the SNAP mocks <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </article>
        </Reveal>
      </div>
      {d.bundle && (
        <Reveal className="mt-4">
          <div className="relative overflow-hidden rounded-3xl border border-gold-line bg-gradient-to-r from-gold-tint via-white to-oxblood-tint p-5 shadow-card sm:p-6">
            <div className="relative flex flex-wrap items-center gap-5">
              <span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-gold text-white shadow-glow"><Layers className="size-6" aria-hidden /></span>
              <div className="min-w-[240px] flex-1"><p className="font-display text-[20px] font-bold leading-tight text-ink">Sitting both? 20 mocks for {rs(d.bundle)} <s className="ml-1 text-[14px] font-medium text-ink-faint">{was(d.bundle)}</s></p><p className="mt-1 text-[13px] leading-[1.55] text-ink-muted">10 CAT mocks and 10 SNAP mocks together, with the same analysis and solutions for each. {formatPaise(Math.round(priceView(d.bundle).payablePaise / 20))} a mock.</p></div>
              <ButtonLink href={buyHref(d.bundle)} size="lg" data-track="home_bundle">Get both exams <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </div>
        </Reveal>
      )}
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

/** 5. Plan: the one-to-one calls. */
export function HomePlan({ d }: { d: HomeData }) {
  const calls = [
    { p: d.guidance, title: "Guidance call", mins: "30 minutes", body: "Where you stand today, which exams to aim for and what to do next. A clear read, in half an hour.", pts: ["Your scores and target colleges, honestly read", "Which exam and attempt make sense", "A clear next step"] },
    { p: d.strategy, title: "Strategy call", mins: "45 minutes", body: "A proper plan: your attempt strategy, a shortlist and the route to the interview.", pts: ["Section-by-section attempt plan", "A college shortlist that fits your profile", "How to get to, and through, the interview"] },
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

/** 6. Convert: interview prep, with a reason to look now even though it is not open yet. */
export function HomeConvert() {
  const tiles = [[Users, "Mock PIs", "A real personal interview with someone who sat the same panel, and a written report."], [MessagesSquare, "Group discussions", "GD and GE batches with a moderator who interrupts like a real panel."], [Layers, "Panel interviews", "Three interviewers, like the final round. Rehearse it before it counts."], [FileText, "WAT and SOP review", "Your essay or SOP marked, with the weakest paragraph rewritten."]] as const;
  return (
    <section aria-labelledby="convert-title" className="relative overflow-hidden rounded-3xl bg-night px-6 py-10 text-surface shadow-lift ring-1 ring-white/10 sm:px-10 sm:py-12">
      <span aria-hidden className="absolute -left-16 -top-20 size-64 rounded-full bg-oxblood/40 blur-3xl" />
      <span aria-hidden className="absolute -bottom-24 right-0 size-72 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-semibold leading-none text-gold"><Lock className="size-3.5" aria-hidden />Opens after the SNAP season</span>
          <h2 id="convert-title" className="mt-4 font-display text-[30px] font-bold leading-[1.12] sm:text-[36px]">Step 3 · Convert. Interview prep with last year&apos;s converts.</h2>
          <p className="mt-3 max-w-[52ch] text-[14.5px] leading-[1.7] text-dark-soft">Scores get you the call. The interview gets you the seat. The people who will sit across from you in practice are the people who sat the same panels and converted.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">{tiles.map(([Icon, t, b]) => <li key={t} className="rounded-2xl border border-white/10 bg-white/[0.05] p-4"><span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-gold"><Icon className="size-[18px]" aria-hidden /></span><h3 className="mt-2.5 text-[14px] font-bold">{t}</h3><p className="mt-1 text-[12.5px] leading-[1.6] text-dark-soft">{b}</p></li>)}</ul>
          <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/free-guide" variant="onDark" size="lg" data-track="home_free_guide">Get the free 48-hour interview checklist <ArrowRight className="size-4" /></ButtonLink><ButtonLink href="/contact" variant="secondary" size="lg" className="border-white/20 bg-white/10 text-surface hover:bg-white/15 hover:text-surface">Ask us about it</ButtonLink></div>
        </div>
        <div className="self-center" aria-label="Sample feedback report">
          <div className="overflow-hidden rounded-2xl bg-white text-ink shadow-pop">
            <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
            <div className="p-5">
              <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample feedback report</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
              <div className="mt-3 flex items-center justify-between"><p className="font-display text-[17px] font-bold">Mock PI · HR profile</p><span className="tnum rounded-full bg-oxblood-tint px-3 py-1.5 text-[13px] font-bold text-oxblood">7.2 / 10</span></div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">{[["Clarity", 8], ["Structure", 6], ["Depth", 7], ["Composure", 8]].map(([k, v]) => <div key={k as string} className="rounded-lg bg-surface p-2.5"><div className="flex justify-between text-[11.5px] text-ink-2"><span>{k}</span><b className="tnum">{v}</b></div><div className="mt-1.5 h-1.5 rounded-full bg-line-soft"><div className="h-1.5 rounded-full bg-teal" style={{ width: `${(v as number) * 10}%` }} /></div></div>)}</div>
              <p className="mt-3 text-[12px] font-semibold text-ink">What to fix first</p>
              <p className="mt-1 text-[12px] leading-[1.6] text-ink-muted">Your answer to &quot;why this college&quot; names three features that every college has. Lead with the one thing only this college offers you, then back it with a specific example.</p>
              <p className="mt-3 text-[12px] font-semibold text-ink">Questions to prepare</p>
              <p className="mt-1 text-[12px] leading-[1.6] text-ink-muted">Walk me through the decision to leave your first role. · What would your manager say about you?</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 7. A way in for anyone who is not sure where to start. */
export function HomeStart({ d }: { d: HomeData }) {
  const options = [
    { t: "I'm sitting CAT", b: "Ten full-length mocks in the real pattern.", href: "/cat-mocks", cta: "CAT mocks" },
    { t: "I'm sitting SNAP", b: "Start with a test mock and see the analysis.", href: "/mocks", cta: "SNAP mocks" },
    { t: "I'm sitting both", b: "20 mocks for one price.", href: d.bundle ? buyHref(d.bundle) : "/cat-mocks", cta: d.bundle ? `Get the bundle · ${rs(d.bundle)}` : "See the packs" },
    { t: "I'm not sure yet", b: "Talk it through on a 30-minute call.", href: "/guidance", cta: "Book a guidance call" },
  ];
  return (
    <section aria-labelledby="start-title">
      <Reveal className="mb-5 max-w-[620px]"><Eyebrow>Where do I start?</Eyebrow><h2 id="start-title" className="type-display mt-3 text-ink">Tell us where you are. We&apos;ll point the way.</h2></Reveal>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        <h2 className="type-display text-surface">Start with one mock, or one conversation.</h2>
        <p className="mt-4 text-[15px] leading-[1.7] text-dark-soft">The exam is the first gate and the interview is the last. Begin where you are, and we&apos;ll be there for the rest.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="#practice" variant="onDark" size="lg" className="px-6">Take a mock <ArrowRight className="size-4" /></ButtonLink>
          <ButtonLink href="/guidance" variant="secondary" size="lg" className="border-white/15 bg-white/10 text-surface hover:bg-white/15 hover:text-surface">{d.guidance ? `Guidance call · ${rs(d.guidance)}` : "Guidance call"}</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

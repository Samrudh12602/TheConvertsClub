import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, ChevronDown, Gauge, Gift, ListChecks, MonitorPlay, ShieldCheck, Sparkles, Target } from "lucide-react";
import { auth, googleEnabled } from "@/auth";
import { LogoMark } from "@/components/brand/logo-mark";
import { SiteAnalytics } from "@/components/site/analytics";
import { StartPicker, type BuyOption, type StartExam } from "@/components/site/start-picker";
import { ButtonLink } from "@/components/ui/button";
import { BUSINESS } from "@/lib/business";
import { getProducts } from "@/lib/catalog";
import { CAT_SERIES_TOTAL, CAT_TEN_SLUG, TRIPLE_COUNT, TRIPLE_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { formatPaise } from "@/lib/money";
import { priceView } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Take a full mock free",
  description: "A full-length SNAP, CAT or XAT mock on the real exam screen, with full analysis and a worked solution for every question. Free account, no card.",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const FAQ = [
  { q: "Is the free mock really free?", a: "Yes. Each exam, SNAP, CAT and XAT, has one free full-length test mock. You only need a free account. No card, no payment." },
  { q: "How long does a mock take?", a: "SNAP is 60 minutes, CAT is 2 hours and XAT is 3 hours, like the real exams. Start whenever you have the time, and sit it in one go on a laptop or desktop." },
  { q: "What do I get after I submit?", a: "Your score, accuracy and attempt rate, section-wise and topic-wise results, what went wrong on each question, and a worked solution for every question." },
  { q: "What is the pre-CAT price?", a: "The first buyers of each pack get it at a lower price. When the seats are gone, the price goes back up. The seats left are shown on each pack." },
  { q: "Is it a subscription?", a: "No. You pay once for a pack and the mocks are yours to take. There is no auto-renewal." },
] as const;

const STEPS = [
  { icon: Target, title: "Pick your exam", text: "SNAP, CAT, XAT, or all three." },
  { icon: MonitorPlay, title: "Sit it on the real screen", text: "The exam palette, mark-for-review and a server clock, like the real thing." },
  { icon: ListChecks, title: "See what went wrong", text: "Your score, your mistakes by type, and a worked solution for every question." },
] as const;

const WHY = [
  { icon: MonitorPlay, title: "The real exam screen", text: "Palette, mark-for-review, timed sections. You get used to the screen before the day." },
  { icon: Gauge, title: "Score, accuracy and attempts", text: "Section-wise and topic-wise results, so you know where the marks went." },
  { icon: ListChecks, title: "Why you lost each mark", text: "Careless, concept gap, time lost, or never reached, for every wrong answer." },
  { icon: BookOpenCheck, title: "A worked solution for all", text: "Every question explained, so each mock teaches you something." },
] as const;

export default async function StartPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const sp = await searchParams;
  const session = await auth();
  const student = session?.user?.role === "STUDENT";
  const asked = (sp.exam ?? "").toUpperCase();
  const initial: StartExam | null = asked === "SNAP" || asked === "CAT" || asked === "XAT" || asked === "ALL" ? asked : null;

  const products = await getProducts();
  const find = (slug: string) => products.find((p) => p.slug === slug) ?? null;
  const option = (slug: string, label: string, mocks: string, extra?: string): BuyOption | null => {
    const p = find(slug);
    if (!p) return null;
    const v = priceView(p);
    return { slug, label, mocks, price: formatPaise(v.payablePaise), was: v.strikePaise !== null ? formatPaise(v.strikePaise) : null, seatsLeft: p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : null, extra };
  };
  const snap5 = option("snap-mocks-5", "SNAP, 5 full mocks", "5 full SNAP mocks");
  const snap = option("snap-mocks-10", "SNAP, 10 full mocks", "10 full SNAP mocks");
  const catPack = option(CAT_TEN_SLUG, `CAT, ${CAT_SERIES_TOTAL} full mocks`, `${CAT_SERIES_TOTAL} full CAT mocks`);
  const xatPack = option(XAT_PACK_SLUG, `XAT, ${XAT_SERIES_TOTAL} full mocks`, `${XAT_SERIES_TOTAL} full XAT mocks`);
  const triple = option(TRIPLE_SLUG, "All three exams: SNAP + CAT + XAT", `${TRIPLE_COUNT} full mocks`);
  const apart = [find("snap-mocks-10"), find(CAT_TEN_SLUG), find(XAT_PACK_SLUG)];
  const together = find(TRIPLE_SLUG);
  const saved = together && apart.every(Boolean) ? apart.reduce((n, p) => n + priceView(p!).payablePaise, 0) - priceView(together).payablePaise : 0;
  const bundle = triple ? { ...triple, saving: saved > 0 ? formatPaise(saved) : null } : null;
  const some = (...xs: (BuyOption | null)[]) => xs.filter((x): x is BuyOption => x !== null);
  const buy: Partial<Record<StartExam, BuyOption[]>> = { ...(snap || snap5 ? { SNAP: some(snap5, snap) } : {}), ...(catPack ? { CAT: [catPack] } : {}), ...(xatPack ? { XAT: [xatPack] } : {}), ...(bundle ? { ALL: [bundle] } : {}) };
  const cards = some(snap5, snap, catPack, xatPack, bundle);
  const anySeats = cards.some((c) => c.seatsLeft);

  return (
    <div className="min-h-screen bg-paper pb-24 text-ink sm:pb-0">
      {/* ───── Hero ───── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#5E1620] via-[#7A1F2B] to-[#3b0e15] text-white">
        <LogoMark tone="paper" className="pointer-events-none absolute -right-24 top-10 h-[420px] w-auto opacity-[0.07]" />
        <div aria-hidden className="pointer-events-none absolute -left-24 top-1/3 size-72 rounded-full bg-[#C98F2A]/20 blur-3xl" />
        <header className="relative mx-auto flex max-w-[920px] items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline hover:no-underline" aria-label={`${BUSINESS.brand}, home`}>
            <LogoMark tone="paper" className="h-[32px] w-auto flex-none" />
            <span className="font-display text-[15px] font-bold text-white">{BUSINESS.brand}</span>
          </Link>
          {student ? <Link href="/student" className="text-[13px] font-semibold text-white/85 no-underline hover:text-white">My dashboard</Link> : <Link href="/login?next=/student/mocks" className="rounded-full border border-white/30 px-4 py-1.5 text-[13px] font-semibold text-white no-underline hover:bg-white/10 hover:no-underline">Log in</Link>}
        </header>

        <section className="relative mx-auto max-w-[920px] px-5 pb-28 pt-8 sm:pb-32 sm:pt-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E3B35A]/50 bg-[#E3B35A]/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><Sparkles className="size-3.5" aria-hidden />{anySeats ? "Pre-CAT prices on now" : "SNAP · CAT · XAT"}</span>
          <h1 className="mt-5 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-[68px]">Take a full mock.<br /><span className="text-[#E3B35A]">Free.</span></h1>
          <p className="mt-5 max-w-[560px] text-[17px] leading-[1.6] text-white/85 sm:text-[19px]">SNAP, CAT or XAT on the real exam screen. See your score, what went wrong, and a worked solution for every question.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#start" data-track="start_hero_free" className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-8 font-display text-[20px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline shadow-pop hover:no-underline hover:brightness-105">Take it free <ArrowRight className="size-5" aria-hidden /></a>
            <a href="#packs" data-track="start_hero_buy" className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-2xl border-2 border-white/70 px-8 font-display text-[20px] font-extrabold uppercase tracking-wide text-white no-underline hover:bg-white/10 hover:no-underline">Buy now</a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-white/80">
            {["Real exam screen", "Full analysis", "Worked solutions", "No card to start"].map((t) => <li key={t} className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#E3B35A]" aria-hidden />{t}</li>)}
          </ul>
        </section>
      </div>

      <main className="mx-auto max-w-[920px] px-5">
        {/* ───── The choice ───── */}
        <section id="start" className="relative z-10 -mt-20 scroll-mt-4 rounded-[28px] border border-line bg-card p-5 shadow-pop sm:-mt-24 sm:p-9" aria-label="Choose your exam">
          {student ? (
            <div className="text-center">
              <h2 className="font-display text-[26px] font-bold text-ink">You already have an account.</h2>
              <p className="mt-1.5 text-[14px] text-ink-muted">Your free test mocks are waiting in your mocks.</p>
              <ButtonLink href="/student/mocks" size="lg" className="mx-auto mt-5 min-h-[64px] w-full max-w-[420px] rounded-2xl text-[20px] font-extrabold uppercase" data-track="start_open_mocks">Open my free mock <ArrowRight className="size-5" aria-hidden /></ButtonLink>
            </div>
          ) : <StartPicker initial={initial} googleEnabled={googleEnabled()} buy={buy} />}
        </section>

        {/* ───── How it works ───── */}
        <section className="mt-16" aria-labelledby="how">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">How it works</p>
          <h2 id="how" className="mt-1 text-center font-display text-[28px] font-bold leading-[1.15] text-ink sm:text-[34px]">Three steps. Under a minute to begin.</h2>
          <ol className="mt-7 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-line bg-card p-5 shadow-card">
                <span className="absolute -top-3 left-5 flex size-7 items-center justify-center rounded-full bg-oxblood font-display text-[13px] font-bold text-white">{i + 1}</span>
                <span className="mt-1 flex size-11 items-center justify-center rounded-xl bg-oxblood-tint text-oxblood"><s.icon className="size-5" aria-hidden /></span>
                <p className="mt-3 font-display text-[18px] font-bold leading-tight text-ink">{s.title}</p>
                <p className="mt-1 text-[13.5px] leading-[1.55] text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ───── What your analysis shows ───── */}
        <section className="mt-16 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#16130F] to-[#2b1015] p-6 text-white shadow-pop sm:p-10" aria-labelledby="why">
          <div className="grid gap-8 sm:grid-cols-2 sm:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E3B35A]">Not just a score</p>
              <h2 id="why" className="mt-1 font-display text-[28px] font-bold leading-[1.12] sm:text-[34px]">Most mocks tell you your score. Ours tell you <span className="text-[#E3B35A]">why</span>.</h2>
              <ul className="mt-5 grid gap-3.5">
                {WHY.map((w) => (
                  <li key={w.title} className="flex gap-3">
                    <span className="flex size-9 flex-none items-center justify-center rounded-lg bg-white/10 text-[#E3B35A]"><w.icon className="size-[18px]" aria-hidden /></span>
                    <span><span className="block text-[14.5px] font-semibold">{w.title}</span><span className="block text-[13px] leading-[1.5] text-white/70">{w.text}</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-5 text-ink shadow-pop" aria-hidden>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-faint">An example of your analysis</p>
              <p className="mt-1 font-display text-[18px] font-bold">Where your marks went</p>
              {[["Careless slips", "w-[38%]", "bg-[#e0562d]"], ["Concept gaps", "w-[62%]", "bg-[#6b46ab]"], ["Time lost", "w-[28%]", "bg-[#C98F2A]"], ["Never reached", "w-[16%]", "bg-[#8a94a0]"]].map(([l, w, c]) => (
                <div key={l} className="mt-3.5">
                  <div className="flex justify-between text-[12px] font-semibold text-ink-2"><span>{l}</span></div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#eceae6]"><div className={`h-full rounded-full ${w} ${c}`} /></div>
                </div>
              ))}
              <p className="mt-4 rounded-lg bg-[#f6f3ee] px-3 py-2 text-[11.5px] leading-[1.5] text-ink-muted">Illustration only. Your own analysis shows your real numbers, question by question.</p>
            </div>
          </div>
        </section>

        {/* ───── All packs ───── */}
        {cards.length > 0 && (
          <section id="packs" className="mt-16 scroll-mt-4" aria-labelledby="after">
            <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">{anySeats ? "Pre-CAT prices" : "Mock packs"}</p>
            <h2 id="after" className="mt-1 text-center font-display text-[28px] font-bold leading-[1.15] text-ink sm:text-[34px]">Get the full mocks straight away</h2>
            <p className="mx-auto mt-2 max-w-[520px] text-center text-[14px] text-ink-muted">Pay once. No subscription. Every mock comes with the full analysis and worked solutions.</p>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {cards.map((t, i) => {
                const best = i === cards.length - 1 && cards.length >= 4;
                return (
                  <li key={t.slug} className={`relative flex flex-col rounded-2xl p-5 ${best ? "border-2 border-gold bg-gradient-to-b from-gold-tint to-white shadow-lift" : "border border-line bg-card shadow-card"}`}>
                    {best && <span className="absolute -top-3 left-4 rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Best value</span>}
                    <p className="text-[13px] font-semibold text-ink-muted">{t.label.split(":")[0].replace(/, (\d+) full mocks/, " · $1 mocks").split(",")[0]}</p>
                    <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2"><span className="font-display text-[34px] font-bold leading-none text-ink">{t.price}</span>{t.was && <span className="text-[14px] text-ink-faint line-through">{t.was}</span>}</p>
                    <p className="mt-1.5 flex-1 text-[12.5px] text-ink-muted">{t.mocks}</p>
                    {t.seatsLeft ? <p className="mt-2 text-[11.5px] font-semibold text-oxblood">Only {t.seatsLeft} seat{t.seatsLeft === 1 ? "" : "s"} left</p> : null}
                    <ButtonLink href={`/checkout?product=${t.slug}`} size="lg" className="mt-4 min-h-[52px] w-full rounded-xl text-[16px] font-extrabold uppercase tracking-wide" data-track={`start_tile_buy_${t.slug}`}>Buy now</ButtonLink>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-center text-[13px]"><Link href="/packages" className="font-semibold" data-track="start_see_packs">See every pack and add-on</Link></p>
          </section>
        )}

        {/* ───── FAQ ───── */}
        <section className="mt-16" aria-labelledby="faq">
          <h2 id="faq" className="text-center font-display text-[28px] font-bold text-ink sm:text-[34px]">Quick answers</h2>
          <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-card">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown className="size-4 flex-none text-ink-faint transition group-open:rotate-180" aria-hidden /></summary>
                <p className="mt-2 text-[14px] leading-[1.65] text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ───── Last call ───── */}
        <section className="mb-14 mt-16 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#5E1620] to-[#7A1F2B] p-7 text-center text-white shadow-pop sm:p-12">
          <Gift className="mx-auto size-9 text-[#E3B35A]" aria-hidden />
          <h2 className="mt-3 font-display text-[30px] font-extrabold leading-[1.1] sm:text-[40px]">Find out where you stand.</h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-[1.6] text-white/85">Take a full mock free, or get the whole set at the pre-CAT price.</p>
          <div className="mx-auto mt-6 flex max-w-[560px] flex-col gap-3 sm:flex-row">
            <a href="#start" data-track="start_footer_free" className="inline-flex min-h-[62px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[20px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline hover:no-underline hover:brightness-105">Take it free <ArrowRight className="size-5" aria-hidden /></a>
            <a href="#packs" data-track="start_footer_buy" className="inline-flex min-h-[62px] flex-1 items-center justify-center rounded-2xl border-2 border-white/70 px-6 font-display text-[20px] font-extrabold uppercase tracking-wide text-white no-underline hover:bg-white/10 hover:no-underline">Buy now</a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-ink-faint">
        <p>{BUSINESS.brand} · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/refunds">Refunds</Link> · <Link href="/contact">Contact</Link></p>
      </footer>
      <SiteAnalytics />
    </div>
  );
}

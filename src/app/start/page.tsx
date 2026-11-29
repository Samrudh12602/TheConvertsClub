import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, ChevronDown, ListChecks, MonitorPlay, ShieldCheck, Sparkles, Target } from "lucide-react";
import { auth, googleEnabled } from "@/auth";
import { LogoMark } from "@/components/brand/logo-mark";
import { SiteAnalytics } from "@/components/site/analytics";
import { QuickStartForm } from "@/components/site/quick-start-form";
import { ButtonLink } from "@/components/ui/button";
import { BUSINESS } from "@/lib/business";
import { getProducts } from "@/lib/catalog";
import { CAT_ON, CAT_SERIES_TOTAL, CAT_TEN_SLUG, EXAMS_LABEL, SNAP_XAT_BUNDLE_SLUG, SNAP_XAT_COUNT, TRIPLE_COUNT, TRIPLE_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { FounderNote } from "@/components/site/founder";
import { formatPaise } from "@/lib/money";
import { priceView } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Take a full mock free",
  description: `A full-length ${CAT_ON ? "SNAP, CAT or XAT" : "SNAP or XAT"} mock on the real exam screen, with full analysis and a worked solution for every question. Free account, no card.`,
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const FAQ = [
  { q: "Is the free mock really free?", a: `Yes. Each exam, ${EXAMS_LABEL}, has one free full-length test mock. You only need your email, and a link we send you to log in. No card, no payment.` },
  { q: "How long does a mock take?", a: `SNAP is 60 minutes${CAT_ON ? ", CAT is 2 hours" : ""} and XAT is 3 hours, like the real exams. Start whenever you have the time, and sit it in one go on a laptop or desktop.` },
  { q: "What do I get after I submit?", a: "Your score, accuracy and attempt rate, section-wise and topic-wise results, what went wrong on each question, and a worked solution for every question." },
  { q: "Is there a launch price?", a: "Some packs have a lower price for the first buyers. When the seats are gone, the price goes back up. Any seats left are shown on the pack." },
  { q: "Is it a subscription?", a: "No. You pay once for a pack and the mocks are yours to take. There is no auto-renewal." },
] as const;

const STEPS = [
  { icon: Target, title: "Enter your email", text: "We send you a login link. No password, no card." },
  { icon: ListChecks, title: "Set up your profile", text: "Tap the link, tell us a little about you (about a minute), and your dashboard opens." },
  { icon: MonitorPlay, title: "Take your free mock", text: "On the real exam screen, then see your score and what went wrong." },
] as const;

interface Pack { slug: string; label: string; mocks: string; price: string; was: string | null; seatsLeft: number | null }

/** Instagram, Facebook and Messenger open ad links in their own built-in browser, where "Continue with Google" is refused by Google. */
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i;
const tag = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 100) : "") || undefined;

export default async function StartPage({ searchParams }: { searchParams: Promise<{ exam?: string; utm_source?: string; utm_campaign?: string; utm_content?: string; fbclid?: string }> }) {
  const sp = await searchParams;
  const session = await auth();
  const inApp = IN_APP_BROWSER.test((await headers()).get("user-agent") ?? "");
  // Which ad this visit came from, so the owner can see which ad brings real students (kept with the sign-up, never shown to anyone else).
  const src = { source: tag(sp.utm_source), campaign: tag(sp.utm_campaign), content: tag(sp.utm_content), fbclid: sp.fbclid ? true : undefined };
  const student = session?.user?.role === "STUDENT";
  // An ad can say ?exam=cat (or snap, xat, all): it is remembered on their profile, with nothing extra to pick.
  const asked = (sp.exam ?? "").toUpperCase();
  const exam = asked === "SNAP" || (asked === "CAT" && CAT_ON) || asked === "XAT" || asked === "ALL" ? asked : "";

  const products = await getProducts();
  const pack = (slug: string, label: string, mocks: string): Pack | null => {
    const p = products.find((x) => x.slug === slug);
    if (!p) return null;
    const v = priceView(p);
    return { slug, label, mocks, price: formatPaise(v.payablePaise), was: v.strikePaise !== null ? formatPaise(v.strikePaise) : null, seatsLeft: p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : null };
  };
  const cards = [pack("snap-mocks-5", "SNAP · 5 mocks", "5 full SNAP mocks"), pack("snap-mocks-10", "SNAP · 10 mocks", "10 full SNAP mocks"), CAT_ON ? pack(CAT_TEN_SLUG, "CAT · 15 mocks", `${CAT_SERIES_TOTAL} full CAT mocks`) : null, pack(XAT_PACK_SLUG, "XAT · 15 mocks", `${XAT_SERIES_TOTAL} full XAT mocks`), CAT_ON ? pack(TRIPLE_SLUG, "All three exams", `${TRIPLE_COUNT} full mocks`) : pack(SNAP_XAT_BUNDLE_SLUG, "SNAP + XAT", `${SNAP_XAT_COUNT} full mocks`)].filter((c): c is Pack => c !== null);
  const anySeats = cards.some((c) => c.seatsLeft);

  return (
    <div className="min-h-screen bg-paper pb-24 text-ink sm:pb-0">
      {/* ───── Hero with the email box right in it ───── */}
      <div id="top" className="relative overflow-hidden bg-gradient-to-br from-[#5E1620] via-[#7A1F2B] to-[#3b0e15] text-white">
        <LogoMark tone="paper" className="pointer-events-none absolute -right-24 top-10 h-[420px] w-auto opacity-[0.07]" />
        <div aria-hidden className="pointer-events-none absolute -left-24 top-1/3 size-72 rounded-full bg-[#C98F2A]/20 blur-3xl" />
        <header className="relative mx-auto flex max-w-[640px] items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5 no-underline hover:no-underline" aria-label={`${BUSINESS.brand}, home`}>
            <LogoMark tone="paper" className="h-[32px] w-auto flex-none" />
            <span className="font-display text-[15px] font-bold text-white">{BUSINESS.brand}</span>
          </Link>
          {student ? <Link href="/student" className="text-[13px] font-semibold text-white/85 no-underline hover:text-white">My dashboard</Link> : <Link href="/login?next=/student/mocks" className="rounded-full border border-white/30 px-4 py-1.5 text-[13px] font-semibold text-white no-underline hover:bg-white/10 hover:no-underline">Log in</Link>}
        </header>

        <section className="relative mx-auto max-w-[640px] px-5 pb-12 pt-6 text-center sm:pb-16 sm:pt-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E3B35A]/50 bg-[#E3B35A]/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><Sparkles className="size-3.5" aria-hidden />{EXAMS_LABEL.replace(" and ", " · ").replace(", ", " · ")}</span>
          {CAT_ON ? <h1 className="mt-5 font-display text-[44px] font-extrabold leading-[1.02] tracking-tight sm:text-[64px]">Take a full mock.<br /><span className="text-[#E3B35A]">Free.</span></h1> : <h1 className="mt-5 font-display text-[42px] font-extrabold leading-[1.02] tracking-tight sm:text-[62px]">CAT is over.<br />SNAP and XAT<br /><span className="text-[#E3B35A]">are not.</span></h1>}
          <p className="mx-auto mt-4 max-w-[480px] text-[16px] leading-[1.6] text-white/85 sm:text-[18px]">Take your first full mock <b className="text-white">free</b>, on the real exam screen. You get your score, what went wrong, and a worked solution for every question.</p>

          <div className="mx-auto mt-7 max-w-[480px] text-left text-ink" id="start">
            {student ? (
              <div className="rounded-3xl bg-card p-6 text-center shadow-pop">
                <p className="font-display text-[22px] font-bold text-ink">You already have an account.</p>
                <p className="mt-1 text-[14px] text-ink-muted">Your free test mocks are waiting.</p>
                <ButtonLink href="/student/mocks" size="lg" className="mt-4 min-h-[64px] w-full rounded-2xl text-[20px] font-extrabold uppercase" data-track="start_open_mocks">Open my free mock <ArrowRight className="size-5" aria-hidden /></ButtonLink>
              </div>
            ) : <QuickStartForm exam={exam} googleEnabled={googleEnabled() && !inApp} src={src} />}
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/80">
            {["No password", "No card", "Link arrives in seconds"].map((t) => <li key={t} className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#E3B35A]" aria-hidden />{t}</li>)}
          </ul>
        </section>
      </div>

      <main className="mx-auto max-w-[920px] px-5">
        {/* ───── What you get: the real screens ───── */}
        <section className="mt-14" aria-labelledby="proof">
          <h2 id="proof" className="text-center font-display text-[26px] font-bold leading-[1.15] text-ink sm:text-[32px]">This is what you get</h2>
          <p className="mx-auto mt-2 max-w-[520px] text-center text-[14px] text-ink-muted">The exam window looks and behaves like the real test. After you submit, you see exactly where the marks went.</p>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
              <Image src="/start/exam.webp" alt="The mock exam window: timer, question, option choices and the question palette" width={1200} height={821} className="h-auto w-full" sizes="(min-width: 640px) 440px, 100vw" />
              <figcaption className="px-4 py-3 text-[13.5px] font-semibold text-ink">The real exam screen<span className="block text-[12.5px] font-normal text-ink-muted">Timer, question palette, mark for review, Save and Next.</span></figcaption>
            </figure>
            <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
              <Image src="/start/analysis.webp" alt="A sample analysis page: score, accuracy, section-wise bars and what went wrong" width={1200} height={857} className="h-auto w-full" sizes="(min-width: 640px) 440px, 100vw" />
              <figcaption className="px-4 py-3 text-[13.5px] font-semibold text-ink">A full analysis after every mock<span className="block text-[12.5px] font-normal text-ink-muted">Sample page, shown for illustration. Yours uses your own answers.</span></figcaption>
            </figure>
          </div>
        </section>

        {/* ───── How it works ───── */}
        <section className="mt-14" aria-labelledby="how">
          <h2 id="how" className="text-center font-display text-[26px] font-bold leading-[1.15] text-ink sm:text-[32px]">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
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

        {/* ───── Buy straight away ───── */}
        {cards.length > 0 && (
          <section id="packs" className="mt-16 scroll-mt-4" aria-labelledby="after">
            <p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-oxblood">{anySeats ? "Launch prices" : "Mock packs"}</p>
            <h2 id="after" className="mt-1 text-center font-display text-[26px] font-bold leading-[1.15] text-ink sm:text-[32px]">Want the full mocks right now?</h2>
            <p className="mx-auto mt-2 max-w-[520px] text-center text-[14px] text-ink-muted">Pay once. No subscription. Every mock has the full analysis and worked solutions.</p>
            <ul className={`mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 ${cards.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
              {cards.map((t, i) => {
                const best = i === cards.length - 1 && cards.length >= 4;
                return (
                  <li key={t.slug} className={`relative flex flex-col rounded-2xl p-5 ${best ? "border-2 border-gold bg-gradient-to-b from-gold-tint to-white shadow-lift" : "border border-line bg-card shadow-card"}`}>
                    {best && <span className="absolute -top-3 left-4 rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Best value</span>}
                    <p className="text-[13px] font-semibold text-ink-muted">{t.label}</p>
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

        <div className="mt-16"><FounderNote id="start-founder" /></div>

        {/* ───── FAQ ───── */}
        <section className="mb-14 mt-16" aria-labelledby="faq">
          <h2 id="faq" className="text-center font-display text-[26px] font-bold text-ink sm:text-[32px]">Quick answers</h2>
          <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-card">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown className="size-4 flex-none text-ink-faint transition group-open:rotate-180" aria-hidden /></summary>
                <p className="mt-2 text-[14px] leading-[1.65] text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-ink-faint">
        <p>{BUSINESS.brand} · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/refunds">Refunds</Link> · <Link href="/contact">Contact</Link></p>
      </footer>

      {/* Phones: the two choices stay in reach while scrolling. */}
      {!student && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-lift backdrop-blur sm:hidden">
          <div className="mx-auto flex max-w-[480px] items-stretch gap-2.5">
            <a href="#top" data-track="start_sticky_free" className="flex-[1.3] rounded-xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3 py-3 text-center font-display text-[15px] font-extrabold uppercase tracking-wide text-[#16130F] no-underline hover:no-underline">Take it free</a>
            <a href="#packs" data-track="start_sticky_buy" className="flex-1 rounded-xl bg-gradient-to-b from-oxblood-hover to-oxblood-deep px-3 py-3 text-center font-display text-[15px] font-extrabold uppercase tracking-wide text-white no-underline hover:no-underline">Buy now</a>
          </div>
        </div>
      )}
      <SiteAnalytics />
    </div>
  );
}

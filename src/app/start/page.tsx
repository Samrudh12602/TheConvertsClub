import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Gauge, ListChecks, MonitorPlay } from "lucide-react";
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
  { q: "Is it really free?", a: "Yes. Each exam, SNAP, CAT and XAT, has one free full-length test mock. You only need a free account. No card, no payment." },
  { q: "How long does it take?", a: "SNAP is 60 minutes, CAT is 2 hours and XAT is 3 hours, like the real exams. Start whenever you have the time. Sit it in one go on a laptop or desktop." },
  { q: "What do I get after I submit?", a: "Your score, accuracy and attempt rate, section-wise and topic-wise results, what went wrong on each question, and a worked solution for every question." },
] as const;

export default async function StartPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const sp = await searchParams;
  const session = await auth();
  const student = session?.user?.role === "STUDENT";
  const asked = (sp.exam ?? "").toUpperCase();
  const initial: StartExam | null = asked === "SNAP" || asked === "CAT" || asked === "XAT" ? asked : null;

  const products = await getProducts();
  const find = (slug: string) => products.find((p) => p.slug === slug) ?? null;
  const option = (slug: string, label: string, mocks: string, extra?: string): BuyOption | null => {
    const p = find(slug);
    if (!p) return null;
    const v = priceView(p);
    return { slug, label, mocks, price: formatPaise(v.payablePaise), was: v.strikePaise !== null ? formatPaise(v.strikePaise) : null, seatsLeft: p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : null, extra };
  };
  const snap = option("snap-mocks-10", "SNAP, 10 full mocks", "10 full SNAP mocks", find("snap-mocks-5") ? `A 5-pack is ${formatPaise(priceView(find("snap-mocks-5")!).payablePaise)}.` : undefined);
  const catPack = option(CAT_TEN_SLUG, `CAT, ${CAT_SERIES_TOTAL} full mocks`, `${CAT_SERIES_TOTAL} full CAT mocks`);
  const xatPack = option(XAT_PACK_SLUG, `XAT, ${XAT_SERIES_TOTAL} full mocks`, `${XAT_SERIES_TOTAL} full XAT mocks`);
  const buy: Partial<Record<StartExam, BuyOption>> = { ...(snap ? { SNAP: snap } : {}), ...(catPack ? { CAT: catPack } : {}), ...(xatPack ? { XAT: xatPack } : {}) };
  const triple = option(TRIPLE_SLUG, "All three exams", `${TRIPLE_COUNT} full mocks`);
  const apart = [find("snap-mocks-10"), find(CAT_TEN_SLUG), find(XAT_PACK_SLUG)];
  const together = find(TRIPLE_SLUG);
  const saved = together && apart.every(Boolean) ? apart.reduce((n, p) => n + priceView(p!).payablePaise, 0) - priceView(together).payablePaise : 0;
  const bundle = triple ? { ...triple, saving: saved > 0 ? formatPaise(saved) : null } : null;
  const tiles = [snap, catPack, xatPack, triple].filter((t): t is BuyOption => t !== null);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-[860px] items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5 no-underline hover:no-underline" aria-label={`${BUSINESS.brand}, home`}>
          <LogoMark className="h-[30px] w-auto flex-none" />
          <span className="font-display text-sm font-bold text-ink">{BUSINESS.brand}</span>
        </Link>
        {student ? <Link href="/student" className="text-[13px] font-semibold">My dashboard</Link> : <Link href="/login?next=/student/mocks" className="text-[13px] font-semibold">Log in</Link>}
      </header>

      <main className="mx-auto max-w-[860px] px-5 pb-16">
        <section className="pt-4 sm:pt-8">
          <p className="type-eyebrow text-gold-deep">Free for every student</p>
          <h1 className="mt-2 font-display text-[38px] font-bold leading-[1.04] tracking-tight text-ink sm:text-[52px]">Take a full MBA entrance mock. <span className="text-oxblood">Free.</span></h1>
          <p className="mt-4 max-w-[560px] text-[16px] leading-[1.6] text-ink-2">SNAP, CAT or XAT, on the real exam screen. Get your score, what went wrong and a worked solution for every question.</p>
          <ul className="mt-5 grid gap-2.5 text-[13.5px] font-medium text-ink-2 sm:grid-cols-2">
            {[[MonitorPlay, "The real exam screen and clock"], [Gauge, "Score, accuracy and attempt rate"], [ListChecks, "What went wrong on every question"], [BookOpenCheck, "A worked solution for every question"]].map(([Icon, text]) => {
              const I = Icon as typeof MonitorPlay;
              return <li key={text as string} className="flex items-center gap-2.5"><span className="flex size-8 flex-none items-center justify-center rounded-lg bg-oxblood-tint text-oxblood"><I className="size-4" aria-hidden /></span>{text as string}</li>;
            })}
          </ul>
          <p className="mt-4 text-[13.5px] text-ink-2">Already decided? <a href="#packs" className="font-semibold" data-track="start_jump_packs">Jump to the packs and prices</a>.</p>
        </section>

        <section className="mt-9 rounded-3xl border border-line bg-card p-5 shadow-card sm:p-7">
          {student ? (
            <div>
              <h2 className="font-display text-[22px] font-bold text-ink">You already have an account.</h2>
              <p className="mt-1.5 text-[14px] text-ink-muted">Your free test mocks are waiting in your mocks.</p>
              <ButtonLink href="/student/mocks" size="lg" className="mt-4 px-6" data-track="start_open_mocks">Open my free mock <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            </div>
          ) : <StartPicker initial={initial} googleEnabled={googleEnabled()} buy={buy} bundle={bundle} />}
        </section>

        {tiles.length > 0 && (
          <section id="packs" className="mt-10 scroll-mt-4" aria-labelledby="after">
            <h2 id="after" className="font-display text-[22px] font-bold text-ink">Or get the full mocks straight away</h2>
            <p className="mt-1 text-[13.5px] text-ink-muted">Pay once. No subscription. Every mock has the full analysis and worked solutions.</p>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {tiles.map((t) => (
                <li key={t.slug} className="flex flex-col rounded-2xl border border-line bg-card p-4">
                  <p className="text-[12.5px] font-semibold text-ink-muted">{t.label.split(",")[0]}</p>
                  <p className="mt-1 flex items-baseline gap-2"><span className="font-display text-[26px] font-bold leading-none text-ink">{t.price}</span>{t.was && <span className="text-[12px] text-ink-faint line-through">{t.was}</span>}</p>
                  <p className="mt-1.5 flex-1 text-[12px] text-ink-faint">{t.mocks}</p>
                  {t.seatsLeft ? <p className="mt-2 inline-block self-start rounded-full bg-gold-tint px-2 py-0.5 text-[10.5px] font-semibold text-gold-deep">Pre-CAT price</p> : null}
                  <ButtonLink href={`/checkout?product=${t.slug}`} size="md" variant="secondary" className="mt-3 w-full rounded-lg" data-track={`start_tile_buy_${t.slug}`}>Buy now</ButtonLink>
                </li>
              ))}
            </ul>
            <Link href="/packages" className="mt-3 inline-block text-[13px] font-semibold" data-track="start_see_packs">See every pack</Link>
          </section>
        )}

        <section className="mt-10" aria-labelledby="faq">
          <h2 id="faq" className="font-display text-[22px] font-bold text-ink">Quick answers</h2>
          <dl className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
            {FAQ.map((f) => <div key={f.q} className="px-5 py-4"><dt className="text-[14px] font-semibold text-ink">{f.q}</dt><dd className="mt-1 text-[13.5px] leading-[1.6] text-ink-muted">{f.a}</dd></div>)}
          </dl>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-6 text-center text-[12px] text-ink-faint">
        <p>{BUSINESS.brand} · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/refunds">Refunds</Link> · <Link href="/contact">Contact</Link></p>
      </footer>
      <SiteAnalytics />
    </div>
  );
}

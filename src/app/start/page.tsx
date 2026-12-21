import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, ListChecks, MonitorPlay, ShieldCheck, Sparkles, Target } from "lucide-react";
import { auth, googleEnabled } from "@/auth";
import { LogoMark } from "@/components/brand/logo-mark";
import { SiteAnalytics } from "@/components/site/analytics";
import { QuickStartForm } from "@/components/site/quick-start-form";
import { ButtonLink } from "@/components/ui/button";
import { BUSINESS } from "@/lib/business";
import { getProducts } from "@/lib/catalog";
import { CAT_ON, CAT_SERIES_TOTAL, CAT_TEN_SLUG, SNAP_ON, SNAP_XAT_BUNDLE_SLUG, SNAP_XAT_COUNT, TRIPLE_COUNT, TRIPLE_SLUG, XAT_PACK_SLUG, XAT_SERIES_TOTAL } from "@/lib/cat";
import { HomeFaq, HomeFounder } from "@/components/site/home-v2";
import { HeroScene } from "@/components/fx/hero-scene";
import { HeroStage } from "@/components/fx/hero-stage";
import { Words } from "@/components/fx/hero";
import { PageShell } from "@/components/fx/shell";
import { FOUNDER_ON } from "@/lib/about-flag";
import { StartDock } from "@/components/fx/start-dock";
import { RevealWords } from "@/components/fx/reveal-words";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Reveal } from "@/components/ui/motion";
import { formatPaise } from "@/lib/money";
import { priceView } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Take a full mock free",
  description: `A full-length XAT mock on the real exam screen, with full analysis and a worked solution for every question. Free account, no card.`,
  robots: { index: false },
};
export const dynamic = "force-dynamic";

const FAQ = [
  { q: "Is the free mock really free?", a: "Yes. There is one free full-length XAT test mock. You only need your email, and a link we send you to log in. No card, no payment." },
  { q: "How long does a mock take?", a: "An XAT mock is 3 hours, like the real exam. Start whenever you have the time, and sit it in one go on a laptop or desktop." },
  { q: "Do you help with the interviews too?", a: "Yes. After the exam come the interviews. We run mock PIs, group discussions, WAT and SOP reviews, and institute-round practice (GIM Achievers Round, GLIM, SPJIMR and more), with people who converted. See Interview prep for the packs." },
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
  // Only XAT is on sale now; an older ad that says snap or all still lands here and gets the XAT mock.
  const exam = (asked === "SNAP" && SNAP_ON) || (asked === "CAT" && CAT_ON) || asked === "XAT" || asked === "ALL" || asked === "SNAP" || asked === "CAT" ? (SNAP_ON || CAT_ON ? asked : "XAT") : "";

  const products = await getProducts();
  const pack = (slug: string, label: string, mocks: string): Pack | null => {
    const p = products.find((x) => x.slug === slug);
    if (!p) return null;
    const v = priceView(p);
    return { slug, label, mocks, price: formatPaise(v.payablePaise), was: v.strikePaise !== null ? formatPaise(v.strikePaise) : null, seatsLeft: p.earlyBird && p.earlyBird.seatsLeft > 0 ? p.earlyBird.seatsLeft : null };
  };
  const cards = [SNAP_ON ? pack("snap-mocks-5", "SNAP · 5 mocks", "5 full SNAP mocks") : null, SNAP_ON ? pack("snap-mocks-10", "SNAP · 10 mocks", "10 full SNAP mocks") : null, CAT_ON ? pack(CAT_TEN_SLUG, "CAT · 15 mocks", `${CAT_SERIES_TOTAL} full CAT mocks`) : null, pack(XAT_PACK_SLUG, "XAT · 15 mocks", `${XAT_SERIES_TOTAL} full XAT mocks`), CAT_ON ? pack(TRIPLE_SLUG, "All three exams", `${TRIPLE_COUNT} full mocks`) : SNAP_ON ? pack(SNAP_XAT_BUNDLE_SLUG, "SNAP + XAT", `${SNAP_XAT_COUNT} full mocks`) : null, pack("interview-starter", "Interview Starter", "2 mock PIs, GD, WAT, strategy call"), pack("guidance-call", "Guidance call", "30 minutes, one-to-one")].filter((c): c is Pack => c !== null);
  const anySeats = cards.some((c) => c.seatsLeft);

  return (
    <PageShell rail={[]}>
      <div className="pb-24 sm:pb-0">
        {/* ───── Hero with the email box right in it ───── */}
        <HeroStage id="top" className="relative isolate overflow-hidden bg-night text-surface">
          <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[520px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
          <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[480px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[280px] max-sm:blur-[60px]" />
          <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
          <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
          <header className="relative mx-auto flex max-w-[1120px] items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2.5 no-underline hover:no-underline" aria-label={`${BUSINESS.brand}, home`}>
              <LogoMark tone="paper" className="h-[32px] w-auto flex-none" />
              <span className="font-display text-[15px] font-bold text-surface">{BUSINESS.brand}</span>
            </Link>
            {student ? <Link href="/student" className="text-[13px] font-semibold text-white/85 no-underline hover:text-white">My dashboard</Link> : <Link href="/login?next=/student/mocks" className="rounded-full border border-white/30 px-4 py-1.5 text-[13px] font-semibold text-white no-underline hover:bg-white/10 hover:no-underline">Log in</Link>}
          </header>

          <section className="relative mx-auto grid max-w-[1120px] items-center gap-8 px-5 pb-14 pt-4 sm:pt-8 lg:grid-cols-[1.02fr_1fr] lg:gap-10 lg:pb-20">
            <div className="min-w-0 text-center lg:text-left">
              <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#E3B35A]"><Sparkles className="size-3.5" aria-hidden />XAT 2027</span>
              <h1 className="mt-5 font-display text-[46px] font-extrabold leading-[1.02] tracking-tight sm:text-[68px]"><Words text="Take a full XAT mock." /><br /><Words text="Free." from={5} className="bg-gradient-to-r from-[#f0c87a] to-[#e3b35a] bg-clip-text text-transparent" /></h1>
              <p className="mx-auto mt-4 max-w-[480px] animate-fade-up text-[16px] leading-[1.6] text-white/85 [animation-delay:400ms] sm:text-[18px] lg:mx-0">Take your first full mock <b className="text-white">free</b>, on the real exam screen. You get your score, what went wrong, and a worked solution for every question. Then we help you with the interviews.</p>
              <div className="mx-auto mt-7 max-w-[480px] animate-fade-up text-left text-ink [animation-delay:500ms] lg:mx-0" id="start">
                {student ? (
                  <div className="rounded-3xl bg-card p-6 text-center shadow-pop">
                    <p className="font-display text-[22px] font-bold text-ink">You already have an account.</p>
                    <p className="mt-1 text-[14px] text-ink-muted">Your free test mocks are waiting.</p>
                    <ButtonLink href="/student/mocks" size="lg" className="mt-4 min-h-[64px] w-full rounded-2xl text-[20px] font-extrabold uppercase" data-track="start_open_mocks">Open my free mock <ArrowRight className="size-5" aria-hidden /></ButtonLink>
                  </div>
                ) : <QuickStartForm exam={exam} googleEnabled={googleEnabled() && !inApp} src={src} />}
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/80 lg:justify-start">
                {["No password to start", "No card", "Link arrives in seconds"].map((t) => <li key={t} className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#E3B35A]" aria-hidden />{t}</li>)}
              </ul>
            </div>
            <div className="hidden md:block"><HeroScene /></div>
          </section>
        </HeroStage>

        <main className="mx-auto max-w-[1000px] px-5">
          {/* ───── What you get: the real screens ───── */}
          <section className="mt-20" aria-labelledby="proof">
            <div className="text-center"><RevealWords id="proof" text="This is *what you get*" className="font-display text-[30px] font-bold leading-[1.1] text-surface sm:text-[42px]" /></div>
            <Reveal delay={120}><p className="mx-auto mt-3 max-w-[520px] text-center text-[15px] text-dark-body">The exam window looks and behaves like the real test. After you submit, you see exactly where the marks went.</p></Reveal>
            <div className="mt-9 grid gap-6 sm:grid-cols-2">
              {([["/start/exam.webp", "The mock exam window: timer, question, option choices and the question palette", 1200, 821, "The real exam screen", "Timer, question palette, mark for review, Save and Next."], ["/start/analysis.webp", "A sample analysis page: score, accuracy, section-wise bars and what went wrong", 1200, 857, "A full analysis after every mock", "Sample page, shown for illustration. Yours uses your own answers."]] as const).map(([src2, alt, w, h, t, sub], i) => (
                <Reveal key={t} delay={i * 120} className="h-full">
                  <Tilt3D className="h-full">
                    <figure className="beam glass-dark relative h-full overflow-hidden rounded-3xl ring-1 ring-white/10">
                      <Image src={src2} alt={alt} width={w} height={h} className="h-auto w-full" sizes="(min-width: 640px) 440px, 100vw" />
                      <figcaption className="px-5 py-4 text-[14px] font-semibold text-surface">{t}<span className="mt-0.5 block text-[12.5px] font-normal text-dark-soft">{sub}</span></figcaption>
                    </figure>
                  </Tilt3D>
                </Reveal>
              ))}
            </div>
          </section>

          {/* ───── How it works ───── */}
          <section className="mt-24" aria-labelledby="how">
            <div className="text-center"><RevealWords id="how" text="How it *works*" className="font-display text-[30px] font-bold leading-[1.1] text-surface sm:text-[42px]" /></div>
            <ol className="relative mt-10 grid gap-5 sm:grid-cols-3">
              <span aria-hidden className="anim-line-run absolute left-[16%] right-[16%] top-[44px] hidden h-px sm:block" />
              {STEPS.map((s, i) => (
                <Reveal key={s.title} as="li" delay={i * 120} className="h-full">
                  <div className="glass-dark relative h-full rounded-3xl p-6 text-center ring-1 ring-white/10">
                    <span className="relative mx-auto flex size-[60px] items-center justify-center rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] font-display text-[22px] font-extrabold text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)]">{i + 1}</span>
                    <span className="mx-auto mt-4 flex size-11 items-center justify-center rounded-xl bg-gold/15 text-gold ring-1 ring-gold/30"><s.icon className="size-5" aria-hidden /></span>
                    <p className="mt-3 font-display text-[19px] font-bold leading-tight text-surface">{s.title}</p>
                    <p className="mt-1.5 text-[13.5px] leading-[1.6] text-dark-soft">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>

          {/* ───── Buy straight away ───── */}
          {cards.length > 0 && (
            <section id="packs" className="mt-24 scroll-mt-4" aria-labelledby="after">
              <Reveal><p className="text-center text-[11px] font-bold uppercase tracking-[0.18em] text-gold">{anySeats ? "Launch prices" : "Mocks and interview prep"}</p></Reveal>
              <div className="mt-3 text-center"><RevealWords id="after" text="Want more *right now?*" className="font-display text-[30px] font-bold leading-[1.1] text-surface sm:text-[42px]" /></div>
              <Reveal delay={120}><p className="mx-auto mt-3 max-w-[520px] text-center text-[15px] text-dark-body">Pay once. No subscription. Every mock has the full analysis and worked solutions, and every interview session has written feedback.</p></Reveal>
              <ul className={`mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 ${cards.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
                {cards.map((t, i) => {
                  const best = i === cards.length - 1 && cards.length >= 4;
                  return (
                    <Reveal key={t.slug} as="li" delay={i * 70} className="h-full">
                      <Tilt3D className="h-full">
                        <div className={`glass-dark relative flex h-full flex-col rounded-3xl p-5 ring-1 ${best ? "beam ring-gold/60" : "ring-white/10"}`}>
                          {best && <span className="absolute -top-3 left-4 rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#16130F]">Best value</span>}
                          <p className="text-[13px] font-semibold text-dark-soft">{t.label}</p>
                          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2"><span className="bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[34px] font-extrabold leading-none text-transparent">{t.price}</span>{t.was && <span className="text-[14px] text-dark-muted line-through">{t.was}</span>}</p>
                          <p className="mt-1.5 flex-1 text-[12.5px] text-dark-soft">{t.mocks}</p>
                          {t.seatsLeft ? <p className="mt-2 text-[11.5px] font-semibold text-gold">Only {t.seatsLeft} seat{t.seatsLeft === 1 ? "" : "s"} left</p> : null}
                          <ButtonLink href={`/checkout?product=${t.slug}`} variant="onDark" size="lg" className="mt-4 min-h-[52px] w-full rounded-xl text-[15px] font-extrabold uppercase tracking-wide" data-track={`start_tile_buy_${t.slug}`}>Buy now</ButtonLink>
                        </div>
                      </Tilt3D>
                    </Reveal>
                  );
                })}
              </ul>
              <p className="mt-5 text-center text-[13px]"><Link href="/packages" className="font-semibold text-gold" data-track="start_see_packs">See interview prep and every pack</Link></p>
            </section>
          )}

          {FOUNDER_ON && <div className="mt-24"><HomeFounder /></div>}

          {/* ───── FAQ ───── */}
          <div className="mb-20 mt-24"><HomeFaq items={[...FAQ]} title="Quick *answers*" sub="Short ones, before you start." /></div>
        </main>

        <footer className="border-t border-white/10 px-5 py-6 text-center text-[12px] text-dark-muted">
          <p>{BUSINESS.brand} · <Link href="/terms" className="text-dark-soft">Terms</Link> · <Link href="/privacy" className="text-dark-soft">Privacy</Link> · <Link href="/refunds" className="text-dark-soft">Refunds</Link> · <Link href="/contact" className="text-dark-soft">Contact</Link></p>
        </footer>

        {/* Phones: the two choices stay in reach once the sign-up box has scrolled away. */}
        {!student && <StartDock />}
        <SiteAnalytics />
      </div>
    </PageShell>
  );
}

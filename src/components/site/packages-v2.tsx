import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Check, Clock, Compass, FileText, Landmark, MessageSquareText, PenLine, Presentation, ShieldCheck, Users, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { Tilt3D } from "@/components/fx/tilt3d";
import { FlipCard } from "@/components/fx/flip-card";
import { PackFinder, type FinderChoice } from "@/components/fx/pack-finder";
import { Spot } from "@/components/site/fx";
import { InstituteLogo } from "@/components/site/institute-logo";
import { SaveLine } from "@/components/site/save-line";
import { MentorshipTag } from "@/components/site/mentorship-tag";
import { BigPacksGrid } from "@/components/site/big-packs";
import { Head, HomeFaq } from "@/components/site/home-v2";
import { EnrolledOnlyNote, Price, buyHref, buyLabel, isPubliclyPurchasable } from "@/components/site/price";
import { INSTITUTES, NEED_PACKS, PREP_FAQS, SEASON_SLUGS, SEPARATE_SLUG, SESSION_INFO, XAT_MOCK_PACK, plainIncludes, type Institute } from "@/lib/interview-prep";
import { formatPaise } from "@/lib/money";
import { describeCredit, priceView, type CatalogProduct } from "@/lib/pricing";

const GOLD_PRICE = "text-surface [&_.font-display]:bg-gradient-to-b [&_.font-display]:from-white [&_.font-display]:to-[#e9d3a6] [&_.font-display]:bg-clip-text [&_.font-display]:font-extrabold [&_.font-display]:text-transparent";

/** What a pack's credits would cost if bought one session at a time, from the live prices. Null when it can't be worked out or there is nothing to save. */
export function savingsNote(p: CatalogProduct, all: CatalogProduct[]): string | null {
  let sum = 0;
  for (const c of p.credits) {
    if (c.kind === "XAT_MOCK") {
      const x = all.find((y) => y.slug === XAT_MOCK_PACK.slug);
      if (!x) return null;
      sum += Math.round(x.pricePaise / XAT_MOCK_PACK.count) * c.quantity;
      continue;
    }
    const slug = SEPARATE_SLUG[c.kind];
    if (!slug) { if (c.kind === "SOP_REVISION") continue; return null; }
    const single = all.find((x) => x.slug === slug);
    if (!single) return null;
    sum += single.pricePaise * c.quantity;
  }
  const pay = priceView(p).payablePaise;
  if (sum <= pay) return null;
  return `Bought one by one: ${formatPaise(sum)}. You save ${formatPaise(sum - pay)}.`;
}

/** The "which package is for me?" quiz, with each answer's pack, price and a line on why. */
export function FinderSection({ all }: { all: CatalogProduct[] }) {
  const slugs = [...NEED_PACKS.map((n) => n.slug), ...INSTITUTES.map((i) => i.slug), ...SEASON_SLUGS, "mock-pi"];
  const list = slugs.map((slug): FinderChoice | null => {
    const p = all.find((x) => x.slug === slug);
    if (!p) return null;
    const inst = INSTITUTES.find((i) => i.slug === slug);
    return { slug, name: p.name, href: buyHref(p), priceText: formatPaise(priceView(p).payablePaise), price: <div className={GOLD_PRICE}><Price product={p} className="text-[32px]" strikeClassName="text-dark-muted" onDark saveNote={savingsNote(p, all)} /></div>, blurb: inst ? `${inst.hook} This pack is built around that round.` : p.summary };
  }).filter((c): c is FinderChoice => c !== null);
  if (list.length === 0) return null;
  return (
    <section id="find" aria-labelledby="find-title" className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      <div>
        <Head eyebrow="Not sure where to start?" id="find-title" title="Two taps. *Your pack.*" body="Pick the colleges you are aiming for and what you need. We will point you to the pack that fits, and two others worth a look." />
      </div>
      <Reveal delay={120}><PackFinder choices={Object.fromEntries(list.map((c) => [c.slug, c]))} /></Reveal>
    </section>
  );
}

/** Packages built around a need: freshers, work-ex, PI or GD practice, the written round, a panel, an interview a week away. */
export function NeedsSection({ all }: { all: CatalogProduct[] }) {
  const rows = NEED_PACKS.map((n) => ({ n, p: all.find((x) => x.slug === n.slug) })).filter((r): r is { n: (typeof NEED_PACKS)[number]; p: CatalogProduct } => Boolean(r.p));
  if (rows.length === 0) return null;
  return (
    <section id="needs" aria-labelledby="needs-title" className="scroll-mt-24">
      <Head eyebrow="Packages for your need" id="needs-title" title="Pick the pack that *fits you.*" body="Not everyone needs the same practice. Each pack is a set of sessions chosen for one kind of student or one kind of problem, priced below buying the sessions one by one." center />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(({ n, p }, i) => {
          const save = savingsNote(p, all);
          return (
            <Reveal key={p.slug} delay={(i % 4) * 80} className="h-full">
              <Tilt3D className="h-full">
                <Spot className="glass-dark relative flex h-full flex-col rounded-3xl p-5 ring-1 ring-white/10">
                  <span className="inline-flex w-fit rounded-full bg-gold/15 px-2.5 py-1 text-[10.5px] font-extrabold uppercase leading-none tracking-wide text-gold ring-1 ring-gold/30">{n.who}</span>
                  <h3 className="mt-3 min-h-[52px] font-display text-[21px] font-bold leading-tight text-surface">{p.name}</h3>
                  <p className="mt-1.5 min-h-[76px] text-[12.5px] leading-[1.55] text-dark-soft">{p.summary}</p>
                  <div className={clsx("mt-4 min-h-[96px] border-t border-white/10 pt-3", GOLD_PRICE)}><Price product={p} className="text-[30px]" strikeClassName="text-dark-muted" onDark saveNote={save} /></div>
                  <MentorshipTag includes={p.includes} className="mt-3" />
                  <ul className="mt-3 flex flex-1 flex-col gap-2">{plainIncludes(p.includes).slice(0, 4).map((b) => <li key={b} className="flex items-start gap-2 text-[12.5px] leading-[1.5] text-dark-text"><Check className="mt-0.5 size-3.5 flex-none text-gold" aria-hidden />{b}</li>)}</ul>
                  <ButtonLink href={buyHref(p)} variant="onDark" size="sm" className="mt-4 w-full rounded-xl" data-track={`need_buy_${p.slug}`}>Get {p.name}</ButtonLink>
                </Spot>
              </Tilt3D>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** Every package on one list: what is in it, and the price. For people who just want to compare. */
export function AllPackagesList({ all }: { all: CatalogProduct[] }) {
  const slugs = [...NEED_PACKS.map((n) => n.slug), ...INSTITUTES.map((i) => i.slug), ...SEASON_SLUGS];
  const rows = slugs.map((s) => all.find((p) => p.slug === s)).filter((p): p is CatalogProduct => Boolean(p));
  if (rows.length === 0) return null;
  return (
    <section id="compare" aria-labelledby="compare-title" className="scroll-mt-24">
      <Head eyebrow="Every package" id="compare-title" title="All of them, *side by side.*" center />
      <Reveal>
        <ul className="glass-dark divide-y divide-white/10 overflow-hidden rounded-3xl ring-1 ring-white/10">
          {rows.map((p) => (
            <li key={p.slug} className="grid items-center gap-3 px-5 py-4 sm:grid-cols-[1.1fr_2fr_auto_auto] sm:gap-5">
              <p className="font-display text-[16px] font-bold text-surface">{p.name}</p>
              <p className="flex flex-wrap gap-1.5">{p.credits.map((c) => <span key={c.kind} className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-dark-text">{describeCredit(c, "short")}</span>)}</p>
              <div className={clsx(GOLD_PRICE, "sm:text-right")}><Price product={p} className="text-[22px]" strikeClassName="text-dark-muted" onDark compact /></div>
              <ButtonLink href={buyHref(p)} variant="onDark" size="sm" className="rounded-xl" data-track={`compare_buy_${p.slug}`}>Buy</ButtonLink>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function InstituteFront({ i, p, note }: { i: Institute; p: CatalogProduct; note: string | null }) {
  return (
    <article className="beam glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 ring-gold/30">
      <span aria-hidden className="absolute -right-12 -top-12 size-44 rounded-full bg-gold/25 blur-3xl" />
      <InstituteLogo i={i} height={32} className="relative h-14 w-fit max-w-full self-start shadow-[0_14px_34px_rgba(0,0,0,0.5)]" />
      <div className="relative mt-4 min-w-0"><p className="font-display text-[20px] font-bold leading-tight text-surface">{i.round}</p><p className="text-[12.5px] leading-snug text-dark-soft">{i.name} · {i.place}</p></div>
      <p className="relative mt-4 text-[13.5px] leading-[1.6] text-dark-body">{i.hook}</p>
      <div className={clsx("relative mt-4 border-t border-white/10 pt-4", GOLD_PRICE)}><Price product={p} className="text-[34px]" strikeClassName="text-dark-muted" onDark saveNote={note} /></div>
      <ul className="relative mt-4 flex flex-1 flex-col gap-2">{p.includes.map((b) => <li key={b} className="flex items-start gap-2.5 text-[13px] leading-[1.5] text-dark-text"><span className="mt-0.5 flex size-5 flex-none items-center justify-center rounded-full bg-gold/30 text-gold"><Check className="size-3" aria-hidden /></span>{b}</li>)}</ul>
      <ButtonLink href={buyHref(p)} variant="onDark" size="lg" className="relative mt-5 w-full rounded-xl py-3.5" data-track={`inst_buy_${p.slug}`}>Get the {i.label} pack <ArrowRight className="size-4" /></ButtonLink>
    </article>
  );
}

function InstituteBack({ i, p, note }: { i: Institute; p: CatalogProduct; note: string | null }) {
  return (
    <article className="glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ring-1 ring-white/15">
      <p className="type-eyebrow text-gold">How the {i.label} round works</p>
      <ul className="mt-3 flex flex-col gap-2.5">{i.how.map((b) => <li key={b} className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-dark-text"><span aria-hidden className="mt-[7px] size-1.5 flex-none rounded-full bg-gold" />{b}</li>)}</ul>
      <p className="type-eyebrow mt-5 text-gold">What the pack prepares you for</p>
      <ul className="mt-3 flex flex-col gap-2.5">{i.prep.map((b) => <li key={b} className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-dark-text"><Check className="mt-0.5 size-4 flex-none text-gold" aria-hidden />{b}</li>)}</ul>
      <p className="mt-5 text-[11.5px] leading-[1.6] text-dark-muted">{i.sourceNote}{i.sourceHref && <> <a href={i.sourceHref} target="_blank" rel="noopener noreferrer" className="text-dark-soft underline">Open the page</a>.</>}</p>
      {note && <SaveLine text={note} className="mt-3" />}
      <ButtonLink href={buyHref(p)} variant="onDark" size="sm" className="mt-4 w-full rounded-xl" data-track={`inst_buy_back_${p.slug}`}>Get the {i.label} pack</ButtonLink>
    </article>
  );
}

/** The institute rounds: a card per institute that turns over to show how that round works. */
export function InstituteSection({ all }: { all: CatalogProduct[] }) {
  const rows = INSTITUTES.map((i) => ({ i, p: all.find((x) => x.slug === i.slug) })).filter((r): r is { i: Institute; p: CatalogProduct } => Boolean(r.p));
  if (rows.length === 0) return null;
  const mock = all.find((p) => p.slug === "mock-pi");
  return (
    <section id="institutes" aria-labelledby="inst-title" className="relative scroll-mt-24">
      <Head eyebrow="Institute rounds" id="inst-title" title="Prepare for the *college you've been called by.*" body="GIM, SPJIMR, GLIM, XLRI, XIM, IMT and TAPMI: each pack is built around how that college selects. Turn a card over to see how the round works and what the pack prepares you for." center />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:[&>*:last-child:nth-child(3n+1)]:col-start-2">
        {rows.map(({ i, p }, k) => (
          <Reveal key={i.id} delay={k * 110} className="h-full">
            <FlipCard front={<InstituteFront i={i} p={p} note={savingsNote(p, all)} />} back={<InstituteBack i={i} p={p} note={savingsNote(p, all)} />} />
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6">
        <div className="glass-dark flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5 ring-1 ring-white/10">
          <div className="flex items-center gap-3.5"><span className="flex size-12 flex-none items-center justify-center rounded-2xl bg-gold/15 text-gold ring-1 ring-gold/30"><Landmark className="size-6" aria-hidden /></span><div><p className="font-display text-[18px] font-bold text-surface">A call from another institute?</p><p className="text-[13px] leading-[1.55] text-dark-soft">XLRI, XIMB, IMT, the Symbiosis institutes, NMIMS, TAPMI and more: book a Mock PI and choose &ldquo;institute final&rdquo; as the focus.</p></div></div>
          {mock && <ButtonLink href={buyHref(mock)} variant="onDark" size="sm" data-track="inst_other_mock">Book a Mock PI <ArrowRight className="size-4" /></ButtonLink>}
        </div>
      </Reveal>
      <p className="mt-5 text-center text-[12px] leading-[1.6] text-dark-muted">Selection processes change every year. We build these packs from what each institute publishes and from past candidates, and we are not affiliated with any institute. Institute names and logos belong to the institutes and are used only to show which round a pack is about. Always read the institute&apos;s own notice.</p>
    </section>
  );
}

/** The big packs: four, six or more mock PIs, GDs included, with WhatsApp and chat mentorship. Each with an honest "you save" line. */
export function SeasonSection({ all }: { all: CatalogProduct[] }) {
  const packs = SEASON_SLUGS.map((s) => all.find((p) => p.slug === s)).filter((p): p is CatalogProduct => Boolean(p));
  if (packs.length === 0) return null;
  const notes = Object.fromEntries(packs.map((p) => [p.slug, savingsNote(p, all)]));
  return (
    <section id="season" aria-labelledby="season-title" className="scroll-mt-24">
      <Head eyebrow="Big packs" id="season-title" title="Four, six or more *mock interviews.*" body="For anyone with more than one call, or who wants every round rehearsed more than once. GDs included, and personal mentorship on WhatsApp and chat until your last interview." center />
      <BigPacksGrid packs={packs} notes={notes} track="pkg_buy" />
    </section>
  );
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = { "mock-pi": MessageSquareText, "panel-pi": Users, "pi-one-to-one": Video, "mock-gd": Presentation, wat: PenLine, "sop-detailed": FileText, "sop-basic": FileText, "strategy-call": Compass, "guidance-call": Compass, "quick-guidance": Compass };

/** One session at a time: what each one is (the old Services page), its length, turnaround, price and buy button. */
export function SessionsSection({ all }: { all: CatalogProduct[] }) {
  const rows = SESSION_INFO.map((s) => ({ s, p: all.find((x) => x.slug === s.slug) })).filter((r): r is { s: (typeof SESSION_INFO)[number]; p: CatalogProduct } => Boolean(r.p));
  return (
    <section id="sessions" aria-labelledby="sessions-title" className="scroll-mt-24">
      <Head eyebrow="One session at a time" id="sessions-title" title="Try one *before* you commit" body="Every session is one-to-one or in a small batch, with written feedback you can act on." center />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(({ s, p }, i) => {
          const Icon = ICONS[s.slug] ?? ShieldCheck;
          return (
            <Reveal key={s.slug} delay={(i % 6) * 60} className="h-full">
              <Tilt3D className="h-full">
                <Spot className="glass-dark relative flex h-full flex-col gap-3 rounded-3xl p-5 ring-1 ring-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-11 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><Icon className="size-5" aria-hidden /></span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-dark-text"><Clock className="size-3 text-gold" aria-hidden />{s.mins}</span>
                  </div>
                  <h3 className="font-display text-[19px] font-bold leading-tight text-surface">{s.title}</h3>
                  <p className="flex-1 text-[13px] leading-[1.6] text-dark-soft">{s.what}</p>
                  <p className="text-[12px] font-medium text-gold">{s.you}</p>
                  <div className={clsx("border-t border-white/10 pt-3", GOLD_PRICE)}><Price product={p} className="text-[26px]" strikeClassName="text-dark-muted" onDark /></div>
                  {isPubliclyPurchasable(p) ? <ButtonLink href={buyHref(p)} variant="onDark" aria-label={buyLabel(p, "long")} className="rounded-xl text-[13px]" data-track={`pkg_single_${p.slug}`}>{buyLabel(p)}</ButtonLink> : <EnrolledOnlyNote className="rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-center text-[11.5px] leading-[1.4] text-dark-muted" />}
                </Spot>
              </Tilt3D>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** How it works after you pay: three steps. */
export function PrepSteps() {
  const steps = [
    { t: "Pay securely online", b: "Your credits land the moment payment is confirmed." },
    { t: "Pick your slots", b: "Choose a time from your dashboard, or two windows for a call with our team. Slots for the coming week open every Sunday evening." },
    { t: "Sit it, then read the feedback", b: "Written feedback within 24 hours: what worked, what did not, and what to fix before the next one." },
  ];
  return (
    <section aria-labelledby="steps-title" className="scroll-mt-24">
      <Head eyebrow="How it works" id="steps-title" title="From payment to *feedback,* in three steps" center />
      <ol className="relative grid gap-4 sm:grid-cols-3">
        <span aria-hidden className="anim-line-run absolute left-[16%] right-[16%] top-[44px] hidden h-px sm:block" />
        {steps.map((s, i) => (
          <Reveal key={s.t} as="li" delay={i * 110} className="h-full">
            <div className="glass-dark relative h-full rounded-3xl p-6 text-center ring-1 ring-white/10">
              <span className="relative mx-auto flex size-[60px] items-center justify-center rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] font-display text-[22px] font-extrabold text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)]">{i + 1}</span>
              <p className="mt-4 font-display text-[19px] font-bold leading-tight text-surface">{s.t}</p>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-dark-soft">{s.b}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function PrepFaq() {
  return <HomeFaq items={PREP_FAQS} title="Before you *buy*" sub="The honest answers, in plain words." />;
}

export function PrepFinal({ guidance }: { guidance: CatalogProduct | null }) {
  return (
    <Reveal>
      <section className="relative isolate overflow-hidden rounded-3xl bg-night px-6 py-14 text-center shadow-pop ring-1 ring-white/10 sm:px-10 sm:py-20">
        <span aria-hidden className="anim-aurora-a absolute left-1/2 top-0 -z-10 size-[520px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-oxblood/55 blur-[110px]" />
        <span aria-hidden className="anim-spin-slow absolute left-1/2 top-1/2 -z-10 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/25" />
        <h2 className="mx-auto max-w-[18ch] font-display text-[34px] font-bold leading-[1.08] text-surface sm:text-[48px]">Not sure which one? Talk it through first.</h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-[15.5px] leading-[1.7] text-dark-soft">A 30-minute one-to-one call: where you stand, which rounds to prepare for and what to do first.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href="/guidance" size="lg" className="min-h-[56px] rounded-2xl px-7" data-track="prep_final_guidance">{guidance ? `Book a guidance call · ${formatPaise(priceView(guidance).payablePaise)}` : "Book a guidance call"}</ButtonLink>
          <Link href="#find" className="text-[14px] font-semibold text-gold no-underline hover:underline" data-track="prep_final_find">Find my package</Link>
        </div>
      </section>
    </Reveal>
  );
}

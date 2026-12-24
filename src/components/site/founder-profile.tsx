import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Hammer, Mail, PhoneCall, Plus, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CountUp, Reveal } from "@/components/ui/motion";
import { Tilt3D } from "@/components/fx/tilt3d";
import { Drift } from "@/components/fx/bits";
import { Head } from "@/components/site/home-v2";
import { OWNER } from "@/lib/owner-profile";

const DOING_ICON = { build: Hammer, call: PhoneCall, mail: Mail } as const;

/**
 * The Mentors page's 3D scene: the founder's portrait on a glass slab with floating badges at different depths, tilted by the stage's CSS variables
 * (see HeroStage). Drawn at a fixed 520 x 460 and scaled down on narrow screens.
 */
export function FounderScene() {
  const { photo } = OWNER;
  return (
    <div className="relative mx-auto flex h-[330px] w-full max-w-[560px] justify-center sm:h-[430px] lg:h-[490px]">
      <div className="absolute left-1/2 top-0 h-[460px] w-[520px] origin-top -translate-x-1/2 scale-[0.66] sm:scale-[0.88] lg:scale-100">
        <span aria-hidden className="absolute left-1/2 top-1/2 size-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-[90px] max-sm:blur-[50px]" />
        <span aria-hidden className="anim-spin-slow absolute left-1/2 top-1/2 size-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/40" />
        <span aria-hidden className="anim-spin-slow-rev absolute left-1/2 top-1/2 size-[570px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="stage-3d absolute inset-0">
          <div className="rig-3d absolute inset-0">
            <div aria-hidden className="layer-3d absolute inset-x-[4%] inset-y-[5%] rounded-[32px] bg-gradient-to-br from-white/[0.13] to-white/[0.02] ring-1 ring-white/20" style={{ ["--z" as string]: "-30px", ["--dx" as string]: "-6px", ["--dy" as string]: "-4px" }} />

            {/* the portrait */}
            <div className="layer-3d absolute left-1/2 top-[6%] w-[252px] -translate-x-1/2" style={{ ["--z" as string]: "70px", ["--dx" as string]: "14px", ["--dy" as string]: "8px" }}>
              <div className="animate-float relative overflow-hidden rounded-[28px] bg-white shadow-[0_40px_90px_rgba(0,0,0,0.6)] ring-2 ring-gold/70">
                <Image src={photo.src} alt={`${OWNER.name}, ${OWNER.role}`} width={photo.w} height={photo.h} priority sizes="252px" className="h-auto w-full" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 pb-3.5 pt-12">
                  <p className="font-display text-[18px] font-bold leading-tight text-white">{OWNER.name}</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-[#E3B35A]">{OWNER.role}</p>
                </div>
              </div>
            </div>

            <div aria-hidden className="layer-3d absolute right-[9%] top-[9%]" style={{ ["--z" as string]: "210px", ["--dx" as string]: "46px", ["--dy" as string]: "24px" }}>
              <span className="animate-float-slow flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-4 py-2.5 font-display text-[14px] font-extrabold text-[#16130F] shadow-[0_16px_40px_rgba(201,143,42,0.55)]"><Sparkles className="size-4" />Founder</span>
            </div>
            <div aria-hidden className="layer-3d absolute left-[1%] top-[37%]" style={{ ["--z" as string]: "160px", ["--dx" as string]: "36px", ["--dy" as string]: "18px" }}>
              <div className="animate-float rounded-2xl bg-white px-4 py-3 text-ink shadow-[0_24px_55px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
                <p className="font-display text-[26px] font-extrabold leading-none text-oxblood">100+</p>
                <p className="mt-1 text-[10.5px] font-semibold leading-tight text-ink-body">students<br />mentored</p>
              </div>
            </div>
            <div aria-hidden className="layer-3d absolute right-[3%] top-[50%]" style={{ ["--z" as string]: "130px", ["--dx" as string]: "30px", ["--dy" as string]: "16px" }}>
              <div className="animate-float-slow rounded-2xl bg-[#14100c] px-4 py-3 text-surface shadow-[0_24px_55px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gold">Minor in AI</p>
                <p className="mt-1 font-display text-[16px] font-bold leading-none">IIT Ropar</p>
              </div>
            </div>
            <div aria-hidden className="layer-3d absolute bottom-[3%] left-[6%]" style={{ ["--z" as string]: "110px", ["--dx" as string]: "26px", ["--dy" as string]: "14px" }}>
              <div className="animate-float rounded-2xl bg-white/95 px-4 py-2.5 text-ink shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-oxblood">Engineer by training</p>
                <p className="mt-0.5 text-[12.5px] font-bold leading-tight">BE, Goa Engineering College</p>
              </div>
            </div>
            <div aria-hidden className="layer-3d absolute bottom-[8%] right-[11%]" style={{ ["--z" as string]: "180px", ["--dx" as string]: "40px", ["--dy" as string]: "20px" }}>
              <span className="anim-plus-one flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3.5 py-2 font-display text-[13px] font-extrabold text-[#16130F] opacity-0 shadow-[0_12px_30px_rgba(201,143,42,0.5)]"><Check className="size-4" />Takes your calls</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The founder's story: the letter, the numbers, what he personally does here. */
export function FounderSection() {
  return (
    <section id="founder" aria-labelledby="founder-title" className="relative scroll-mt-24">
      <Drift className="-left-24 top-10 size-[400px] rounded-full bg-gold/20 blur-[120px]" speed={0.07} />
      <Head eyebrow="Meet the founder" id="founder-title" title={`Hi, I'm *${OWNER.first}.* I built this.`} />
      <Reveal>
        <div className="beam glass-dark relative overflow-hidden rounded-[28px] p-6 ring-1 ring-gold/40 sm:p-9">
          <span aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-gold/20 blur-3xl" />
          <div className="relative grid gap-9 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex items-center gap-4">
                <span className="relative size-16 flex-none overflow-hidden rounded-2xl bg-white ring-2 ring-gold/70">
                  <Image src={OWNER.photo.src} alt="" width={OWNER.photo.w} height={OWNER.photo.h} sizes="64px" className="size-full object-cover object-top" />
                </span>
                <div>
                  <p className="font-display text-[22px] font-bold leading-tight text-surface">{OWNER.name}</p>
                  <p className="text-[13px] font-semibold text-gold">{OWNER.role}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-4 text-[15px] leading-[1.75] text-dark-body">
                {OWNER.letter.map((para, i) => <p key={i} className={i === 0 ? "text-[16.5px] text-dark-text" : i === OWNER.letter.length - 1 ? "text-[13px] leading-[1.65] text-dark-muted" : undefined}>{para}</p>)}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <ButtonLink href="/guidance" variant="onDark" size="lg" className="rounded-xl" data-track="founder_call"><PhoneCall className="size-4" />Book a call with {OWNER.first}</ButtonLink>
                <a href={OWNER.linkedin} target="_blank" rel="noopener noreferrer" data-track="founder_linkedin" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-5 text-[14px] font-semibold text-surface no-underline transition hover:border-white/40 hover:bg-white/15 hover:no-underline"><ExternalLink className="size-4" aria-hidden />LinkedIn</a>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <dl className="grid grid-cols-2 gap-3">
                {OWNER.stats.map((s) => (
                  <div key={s.t} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                    <dt className="tnum bg-gradient-to-b from-white to-[#e9d3a6] bg-clip-text font-display text-[34px] font-extrabold leading-none text-transparent"><CountUp value={s.n} />{s.plus ? "+" : ""}</dt>
                    <dd className="mt-2 text-[12px] leading-[1.45] text-dark-soft">{s.t}</dd>
                  </div>
                ))}
              </dl>
              <ul className="flex flex-wrap gap-2">{OWNER.chips.map((c) => <li key={c} className="rounded-full bg-gold/12 px-3 py-1.5 text-[12px] font-semibold text-gold ring-1 ring-gold/30">{c}</li>)}</ul>
            </div>
          </div>
        </div>
      </Reveal>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {OWNER.doing.map((d, i) => {
          const Icon = DOING_ICON[d.icon];
          return (
            <Reveal key={d.t} delay={i * 90} className="h-full">
              <Tilt3D className="h-full">
                <div className="glass-dark flex h-full flex-col gap-3 rounded-3xl p-5 ring-1 ring-white/10">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><Icon className="size-5" aria-hidden /></span>
                  <p className="font-display text-[17px] font-bold leading-tight text-surface">{d.t}</p>
                  <p className="text-[13px] leading-[1.6] text-dark-soft">{d.b}</p>
                </div>
              </Tilt3D>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** The founder's own B-school calls and converts, and how many of his mentees converted where. Text only, as the owner asked. */
export function FounderResults() {
  const max = Math.max(...OWNER.menteeConverts.map((m) => m.n));
  return (
    <section id="converts" aria-labelledby="converts-title" className="relative scroll-mt-24">
      <Head eyebrow="Calls and converts" id="converts-title" title="B-School *Calls & Converts*" body="The B-schools where I received interview calls or converted, and where the students I mentored converted." center />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="h-full">
          <div className="glass-dark h-full rounded-3xl p-6 ring-1 ring-white/10">
            <p className="type-eyebrow text-gold">My own calls</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {OWNER.calls.map((c) => (
                <li key={c.school} className="flex flex-col items-start gap-2.5 rounded-2xl bg-white/[0.06] px-4 py-3.5 ring-1 ring-white/10">
                  <span><span className="block font-display text-[18px] font-bold leading-tight text-surface">{c.school}</span><span className="text-[12px] text-dark-soft">{c.place}</span></span>
                  <span className="flex items-center gap-1 rounded-full bg-gold/25 px-2.5 py-1.5 text-[10.5px] font-extrabold uppercase leading-none tracking-wide text-gold ring-1 ring-gold/40"><Check className="size-3.5" aria-hidden />{c.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={100} className="h-full">
          <div className="beam glass-dark relative h-full overflow-hidden rounded-3xl p-6 ring-1 ring-gold/40">
            <span aria-hidden className="absolute -right-12 -top-12 size-48 rounded-full bg-gold/20 blur-3xl" />
            <p className="relative type-eyebrow text-gold">Mentees who converted</p>
            <ul className="relative mt-4 flex flex-col gap-4">
              {OWNER.menteeConverts.map((m) => (
                <li key={m.school}>
                  <div className="flex items-baseline justify-between gap-3"><span className="text-[14px] font-semibold text-surface">{m.school}</span><span className="tnum font-display text-[20px] font-extrabold leading-none text-gold"><CountUp value={m.n} />+</span></div>
                  <span className="mt-2 block h-2 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-[#C98F2A] via-[#E3B35A] to-[#d98a93]" style={{ width: `${Math.max(12, Math.round((m.n / max) * 100))}%` }} /></span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Empty places in the mentors grid, so the page always has room for the next mentors and invites them in. */
export function OpenMentorSlots({ count, delayFrom = 0 }: { count: number; delayFrom?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Reveal key={i} as="li" delay={((delayFrom + i) % 6) * 70} className="h-full">
          <Tilt3D className="h-full">
            <Link href="/become-a-mentor" data-track={`mentor_slot_${i}`} className="group flex h-full min-h-[300px] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-gold/40 bg-white/[0.03] p-6 text-center no-underline transition hover:border-gold/70 hover:bg-white/[0.07] hover:no-underline">
              <span className="flex size-16 items-center justify-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/40 transition group-hover:scale-110"><Plus className="size-7" aria-hidden /></span>
              <p className="font-display text-[19px] font-bold leading-tight text-surface">Your profile here</p>
              <p className="max-w-[26ch] text-[13px] leading-[1.6] text-dark-soft">Converted a call? Take mocks, GDs and reviews with us, on your own hours.</p>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-gold">Become a mentor <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          </Tilt3D>
        </Reveal>
      ))}
    </>
  );
}

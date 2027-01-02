import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Plus } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { Tilt3D } from "@/components/fx/tilt3d";
import type { PublicMentor } from "@/lib/content";
import { OWNER } from "@/lib/owner-profile";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
const label = "text-[10.5px] font-bold uppercase tracking-[0.12em] text-dark-muted";
const pill = "mt-1.5 w-fit rounded-full px-2.5 py-1 text-[12px] font-bold leading-none";

/** One published mentor: photo (their initials until there is one), name, college, short bio, and rating and sessions once earned. */
export function MentorCard({ m }: { m: PublicMentor }) {
  return (
    <div className="glass-dark flex h-full flex-col rounded-3xl p-4 ring-1 ring-gold/25">
      {m.photoSrc ? (
        // eslint-disable-next-line @next/next/no-img-element -- dynamic/private-backed source, not an optimizable static asset
        <img src={m.photoSrc} alt="" className="aspect-square w-full rounded-2xl bg-white object-cover object-top ring-2 ring-gold/50" />
      ) : (
        <div aria-hidden className="flex aspect-square w-full items-center justify-center rounded-2xl bg-gradient-to-br from-gold/25 to-oxblood/40 font-display text-[56px] font-extrabold text-gold ring-1 ring-gold/30">{initials(m.name)}</div>
      )}
      <h3 className="mt-4 font-display text-[20px] font-bold leading-tight text-surface">{m.name}</h3>
      {m.college && <p className={`${pill} bg-gold/15 text-gold ring-1 ring-gold/30`}>{m.college}</p>}
      {m.bio && <p className="mt-3 text-pretty text-[13.5px] leading-[1.6] text-dark-body">{m.bio}</p>}
      {Boolean(m.highlights?.length) && <ul className="mt-3 flex flex-wrap gap-1.5">{m.highlights!.map((c) => <li key={c} className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-dark-text">{c}</li>)}</ul>}
      {Boolean(m.converted?.length) && (
        <div className="mt-3">
          <p className={label}>Converted</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {m.converted!.slice(0, 8).map((c) => <li key={c} className="rounded-md bg-gold/10 px-2 py-1 text-[11.5px] font-semibold text-gold ring-1 ring-gold/25">{c}</li>)}
            {m.converted!.length > 8 && <li className="px-1 py-1 text-[11.5px] font-semibold text-dark-muted">+{m.converted!.length - 8} more</li>}
          </ul>
        </div>
      )}
      {m.examScores && <p className="tnum mt-3 text-[12px] font-semibold text-dark-text">{m.examScores}</p>}
      {Boolean(m.goodFor?.length) && (
        <div className="mt-3">
          <p className={label}>Good for</p>
          <p className="mt-1 text-[12.5px] leading-[1.55] text-dark-body">{m.goodFor!.join(" · ")}</p>
        </div>
      )}
      {(m.rating || (m.sessions ?? 0) > 0) && (
        <p className="tnum mt-auto border-t border-white/10 pt-3 text-[12px] font-semibold text-dark-text">
          {m.rating && <span>★ {m.rating.avg.toFixed(1)} <span className="font-normal text-dark-muted">({m.rating.count} ratings)</span></span>}
          {m.rating && (m.sessions ?? 0) > 0 && <span className="text-dark-muted"> · </span>}
          {(m.sessions ?? 0) > 0 && <span>{m.sessions} {m.sessions === 1 ? "session" : "sessions"} run</span>}
        </p>
      )}
    </div>
  );
}

/** The founder's card: the same shape as any mentor's, marked "Founder". */
export function FounderCard() {
  return (
    <div className="beam glass-dark flex h-full flex-col rounded-3xl p-4 ring-1 ring-gold/60">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white ring-2 ring-gold/70">
        <Image src={OWNER.photo.src} alt={OWNER.name} width={OWNER.photo.w} height={OWNER.photo.h} priority sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 90vw" className="size-full object-cover object-top" />
      </div>
      <h3 className="mt-4 font-display text-[20px] font-bold leading-tight text-surface">{OWNER.name}</h3>
      <p className={`${pill} bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] uppercase tracking-wide text-[#16130F]`}>{OWNER.role}</p>
      <p className="mt-3 text-pretty text-[13.5px] leading-[1.6] text-dark-body">{OWNER.bio}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">{OWNER.chips.map((c) => <li key={c} className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-dark-text">{c}</li>)}</ul>
      <a href={OWNER.linkedin} target="_blank" rel="noopener noreferrer" data-track="founder_linkedin" className="mt-auto inline-flex w-fit items-center gap-1.5 pt-4 text-[13px] font-bold text-gold no-underline underline-offset-4 hover:underline">LinkedIn <ExternalLink className="size-3.5" aria-hidden /></a>
    </div>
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

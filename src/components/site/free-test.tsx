import { ArrowRight, Gift } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

/** Where "take it free" goes: a logged-in student straight to their mocks, anyone else to a free sign-up that lands there. */
export const freeTestHref = (signedInStudent: boolean) => (signedInStudent ? "/student/mocks" : "/signup?next=/student/mocks");

const FACTS = {
  SNAP: ["60 questions", "60 minutes", "Full analysis and solutions"],
  CAT: ["68 questions", "120 minutes, 3 timed sections", "Full analysis and solutions"],
  XAT: ["95 questions", "3 hours, with Decision Making", "Full analysis and solutions"],
} as const;

/**
 * The free test mock of one exam, as a band between the hero and the packs. It needs a (free) account and nothing else: no card, no payment.
 * A test mock is a first taste, so it is not a pack and earns no returning-student price.
 */
export function FreeTestBand({ exam, signedInStudent }: { exam: keyof typeof FACTS; signedInStudent: boolean }) {
  return (
    <Reveal>
      <section aria-labelledby={`free-${exam}`} className="relative overflow-hidden rounded-3xl border border-gold-line bg-gradient-to-r from-gold-tint via-white to-oxblood-tint p-6 shadow-card sm:p-8">
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="flex size-14 flex-none items-center justify-center rounded-2xl bg-gold text-white shadow-glow"><Gift className="size-7" aria-hidden /></span>
          <div className="min-w-[240px] flex-[1_1_360px]">
            <p className="type-eyebrow text-gold-deep">Free test mock</p>
            <h2 id={`free-${exam}`} className="mt-1 font-display text-[24px] font-bold leading-[1.15] text-ink sm:text-[28px]">Try a full {exam} mock before you pay for anything.</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] font-medium text-ink-2">{FACTS[exam].map((f) => <li key={f} className="flex items-center gap-2"><span aria-hidden className="size-1.5 rounded-full bg-gold" />{f}</li>)}</ul>
          </div>
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            <ButtonLink href={freeTestHref(signedInStudent)} size="lg" className="px-6" data-track={`free_test_${exam.toLowerCase()}`}>{signedInStudent ? "Open my test mock" : "Take it free"} <ArrowRight className="size-4" aria-hidden /></ButtonLink>
            <p className="text-[11.5px] text-ink-muted">{signedInStudent ? "It is in your mocks." : "Needs a free account. No card, no payment."}</p>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

import Link from "next/link";
import { ArrowRight, Mic, PhoneCall } from "lucide-react";
import { Reveal } from "@/components/ui/motion";

const CARDS = [
  { href: "/free-call", Icon: PhoneCall, title: "Free 15-minute call", body: "Not sure where to start? Tell us your calls and get a straight answer.", cta: "Ask for a call", track: "free_call_card" },
  { href: "/practice", Icon: Mic, title: "Free practice room", body: "Real interview questions, a timer and self-recording. No sign-in.", cta: "Start practising", track: "free_practice_card" },
];

/** The two free things, side by side. */
export function FreeHelp() {
  return (
    <section aria-label="Free help" className="grid gap-5 sm:grid-cols-2">
      {CARDS.map(({ href, Icon, title, body, cta, track }, i) => (
        <Reveal key={href} delay={i * 90} className="h-full">
          <Link href={href} data-track={track} className="group glass-dark flex h-full flex-col gap-3 rounded-3xl p-6 no-underline ring-1 ring-gold/30 transition hover:-translate-y-1 hover:no-underline hover:ring-gold/60">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]"><Icon className="size-6" aria-hidden /></span>
            <span className="font-display text-[22px] font-bold leading-tight text-surface">{title}</span>
            <span className="text-[14px] leading-[1.65] text-dark-soft">{body}</span>
            <span className="mt-auto inline-flex items-center gap-1.5 text-[13.5px] font-bold text-gold">{cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}

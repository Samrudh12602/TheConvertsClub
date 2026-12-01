import Link from "next/link";
import { ArrowRight, GraduationCap, Lock, MessageSquareText, PhoneCall, Users, Video } from "lucide-react";
import { MonitorPlay } from "lucide-react";
import { PageHero } from "@/components/fx/page-hero";
import { PageShell } from "@/components/fx/shell";
import { Tilt3D } from "@/components/fx/tilt3d";
import { VaultScene } from "@/components/fx/vault-scene";
import { Magnetic } from "@/components/fx/magnetic";
import { Head } from "@/components/site/home-v2";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

const OPENING = [
  { icon: Video, title: "Mock PIs", body: "A full mock interview, one-to-one, with someone from our team." },
  { icon: Users, title: "Panel interviews", body: "A panel-style round, like the real thing." },
  { icon: MessageSquareText, title: "GD and GE batches", body: "Group discussion practice with feedback you can use." },
  { icon: GraduationCap, title: "WAT and SOP reviews", body: "Your written test answers and statement of purpose, reviewed." },
] as const;

const NOW = [
  { icon: MonitorPlay, title: "SNAP mocks", body: "Full-length mocks on the real exam screen, with the analysis of what went wrong.", href: "/mocks", cta: "See the SNAP mocks", track: "soon_snap" },
  { icon: MonitorPlay, title: "XAT mocks", body: "95 questions with Decision Making, in the real pattern.", href: "/xat-mocks", cta: "See the XAT mocks", track: "soon_xat" },
  { icon: PhoneCall, title: "One-to-one calls", body: "A guidance or strategy call on Zoom, to plan your attempt.", href: "/guidance", cta: "Book a call", track: "soon_calls" },
] as const;

/** Shown in place of an interview-prep page while it is "coming soon". `what` is the page the visitor asked for. */
export function ComingSoon({ what }: { what: string }) {
  return (
    <PageShell rail={[{ id: "top", label: "Start" }, { id: "opening", label: "What's opening" }, { id: "now", label: "Open now" }]}>
      <PageHero
        eyebrow={what}
        icon={<Lock className="size-3.5" aria-hidden />}
        lines={[{ text: "Interview prep" }, { text: "opens after SNAP.", accent: true }]}
        sub="This page is part of interview preparation with last year's converts, which opens after the SNAP season. In the meantime the SNAP and XAT mocks and the one-to-one calls are open."
        actions={<>
          <Magnetic><Link href="/mocks" data-track="soon_hero_mocks" className="group relative inline-flex min-h-[56px] items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[17px] font-extrabold tracking-wide text-[#16130F] no-underline shadow-[0_14px_40px_rgba(201,143,42,0.45)] ring-1 ring-white/30 hover:no-underline hover:brightness-105"><span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-md" /><span className="relative">See the SNAP mocks</span><ArrowRight className="relative size-5 transition group-hover:translate-x-1" aria-hidden /></Link></Magnetic>
          <Magnetic strength={0.2}><ButtonLink href="/contact" variant="secondary" size="lg" className="min-h-[56px] rounded-2xl border-white/20 bg-white/[0.08] px-6 text-[14.5px] text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="soon_hero_contact">Ask us about it</ButtonLink></Magnetic>
        </>}
        scene={<VaultScene />}
      />
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-24 px-5 pb-16 pt-16 sm:gap-32 sm:pb-24 sm:pt-24">
        <section id="opening" aria-labelledby="opening-title" className="scroll-mt-24">
          <Head eyebrow="Opening after SNAP" id="opening-title" title="What *you will* be able to do" body="Mock interviews, group discussions and reviews from people who converted the same calls." center />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OPENING.map((o, i) => (
              <Reveal key={o.title} delay={i * 80} className="h-full">
                <Tilt3D className="h-full">
                  <div className="glass-dark relative h-full overflow-hidden rounded-3xl p-6 ring-1 ring-white/10">
                    <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-dark-soft"><Lock className="size-3" aria-hidden />Soon</span>
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold/30 to-oxblood/40 text-gold ring-1 ring-gold/30"><o.icon className="size-6" aria-hidden /></span>
                    <h3 className="mt-5 font-display text-[19px] font-bold text-surface">{o.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-[1.65] text-dark-soft">{o.body}</p>
                  </div>
                </Tilt3D>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="now" aria-labelledby="now-title" className="scroll-mt-24">
          <Head eyebrow="Open right now" id="now-title" title="Start with what *is open.*" center />
          <div className="grid gap-5 md:grid-cols-3">
            {NOW.map((n, i) => (
              <Reveal key={n.title} delay={i * 90} className="h-full">
                <Tilt3D className="h-full">
                  <Link href={n.href} data-track={n.track} className="beam glass-dark group relative flex h-full flex-col rounded-3xl p-6 no-underline ring-1 ring-white/10 hover:no-underline">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.4)]"><n.icon className="size-6" aria-hidden /></span>
                    <h3 className="mt-5 font-display text-[22px] font-bold text-surface">{n.title}</h3>
                    <p className="mt-2 flex-1 text-[14px] leading-[1.65] text-dark-soft">{n.body}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-bold text-gold">{n.cta}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
                  </Link>
                </Tilt3D>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-center text-[13px] text-dark-muted">Already a student? <Link href="/login" className="font-semibold text-gold">Log in</Link> to see your sessions and credits.</p>
        </section>
      </div>
    </PageShell>
  );
}

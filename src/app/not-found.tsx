import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Cube } from "@/components/fx/bits";
import { LogoMark } from "@/components/brand/logo-mark";

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-night px-5 text-center text-surface">
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[520px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="anim-aurora-b absolute -right-24 bottom-[-18%] -z-10 size-[480px] rounded-full bg-gold/30 blur-[110px] max-sm:size-[280px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      <span aria-hidden className="grain pointer-events-none absolute inset-0 -z-10" />
      <Cube size={80} className="left-[12%] top-[18%] hidden sm:block" speed={0} />
      <Cube size={54} className="bottom-[16%] right-[14%] hidden sm:block" speed={0} />
      <Link href="/" aria-label="The Converts Club, home" className="mb-6 no-underline hover:no-underline"><LogoMark tone="paper" className="h-10 w-auto" /></Link>
      <p aria-hidden className="text-outline font-display text-[clamp(110px,22vw,260px)] font-extrabold leading-none tracking-tight">404</p>
      <h1 className="-mt-2 font-display text-[28px] font-bold leading-tight sm:text-[40px]">That page isn&apos;t <span className="bg-gradient-to-r from-[#f0c87a] to-[#e3b35a] bg-clip-text text-transparent">here.</span></h1>
      <p className="mt-3 max-w-[40ch] text-[15px] leading-[1.7] text-dark-body">It may have moved, or the link is wrong. Here is where most people want to go.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-6 font-display text-[15px] font-extrabold text-[#16130F] no-underline shadow-[0_12px_34px_rgba(201,143,42,0.4)] hover:no-underline hover:brightness-105">Back to the home page<ArrowRight className="size-4" aria-hidden /></Link>
        <Link href="/mocks" className="inline-flex min-h-[52px] items-center rounded-2xl border border-white/20 bg-white/[0.08] px-6 text-[14.5px] font-semibold text-surface no-underline hover:bg-white/15 hover:no-underline">SNAP mocks</Link>
        <Link href="/guidance" className="inline-flex min-h-[52px] items-center rounded-2xl border border-white/20 bg-white/[0.08] px-6 text-[14.5px] font-semibold text-surface no-underline hover:bg-white/15 hover:no-underline">1:1 guidance</Link>
      </div>
    </main>
  );
}

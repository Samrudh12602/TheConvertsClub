"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-night px-5 text-center text-surface">
      <span aria-hidden className="anim-aurora-a absolute -left-32 top-[-12%] -z-10 size-[520px] rounded-full bg-oxblood/55 blur-[110px] max-sm:size-[300px] max-sm:blur-[60px]" />
      <span aria-hidden className="grid-lines absolute inset-0 -z-10" />
      <h1 className="font-display text-[32px] font-bold leading-tight sm:text-[44px]">Something went <span className="bg-gradient-to-r from-[#f0c87a] to-[#e3b35a] bg-clip-text text-transparent">wrong.</span></h1>
      <p className="mt-3 max-w-[42ch] text-[15px] leading-[1.7] text-dark-body">Nothing you did caused this. Try again, and if it keeps happening, email us.</p>
      <button type="button" onClick={reset} className="mt-8 inline-flex min-h-[52px] items-center rounded-2xl bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-7 font-display text-[15px] font-extrabold text-[#16130F] shadow-[0_12px_34px_rgba(201,143,42,0.4)] hover:brightness-105">Try again</button>
    </main>
  );
}

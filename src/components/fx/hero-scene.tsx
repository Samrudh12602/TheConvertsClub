import { Check, Timer } from "lucide-react";
import { CAT_ON } from "@/lib/cat";
import { Clock } from "./clock";

/**
 * The hero's 3D exam: five layers at different depths, tilted by the stage's CSS variables (see HeroStage). It is an illustration of the real
 * screen (section tabs, a question, a palette, the clock, the marking), so it is hidden from screen readers and never claims to be a real paper.
 * The scene is drawn at a fixed 520 x 440 and scaled down for narrow screens.
 */
const cells = Array.from({ length: 30 }, (_, i) => i);
const state = (i: number) => (i === 3 || i === 11 || i === 19 ? "anim-cell-a" : i === 6 || i === 22 ? "anim-cell-b" : i === 14 || i === 27 ? "anim-cell-c" : i < 8 ? "bg-white/25" : "bg-white/10");

export function HeroScene({ clockFrom = 3521, clockNote }: { clockFrom?: number; clockNote?: string } = {}) {
  return (
    <div aria-hidden className="relative mx-auto flex h-[300px] w-full max-w-[560px] justify-center sm:h-[400px] lg:h-[470px]">
      <div className="absolute left-1/2 top-0 h-[440px] w-[520px] origin-top -translate-x-1/2 scale-[0.6] sm:scale-[0.84] lg:scale-100">
        {/* behind the stage: a glow and two slow rings */}
        <span className="absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-oxblood/50 blur-[90px] max-sm:blur-[50px]" />
        <span className="anim-spin-slow absolute left-1/2 top-1/2 size-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/35" />
        <span className="anim-spin-slow-rev absolute left-1/2 top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />

        <div className="stage-3d absolute inset-0">
          <div className="rig-3d absolute inset-0">
            {/* the slab everything sits on */}
            <div className="layer-3d absolute inset-x-[2%] inset-y-[6%] rounded-[28px] bg-gradient-to-br from-white/[0.12] to-white/[0.02] ring-1 ring-white/20" style={{ ["--z" as string]: "-30px", ["--dx" as string]: "-6px", ["--dy" as string]: "-4px" }} />

            {/* the question paper */}
            <div className="layer-3d absolute left-[4%] top-[10%] w-[66%]" style={{ ["--z" as string]: "30px", ["--dx" as string]: "10px", ["--dy" as string]: "6px" }}>
              <div className="animate-float overflow-hidden rounded-2xl bg-surface text-ink shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
                <div className="flex items-center justify-between bg-oxblood-deep px-4 py-2.5">
                  <div className="flex gap-1.5">{["VALR", "Decision Making", "Quant & DI"].map((t, i) => <span key={t} className={`rounded-md px-2.5 py-1 text-[10px] font-bold ${i === 2 ? "bg-white text-oxblood-deep" : "bg-white/15 text-white/80"}`}>{t}</span>)}</div>
                  <span className="text-[10px] font-semibold text-white/80">Question 14</span>
                </div>
                <div className="px-4 pb-4 pt-3.5">
                  <p className="text-[12.5px] font-semibold leading-[1.45]">If x + y = 10 and x − y = 4, what is the value of x?</p>
                  <ul className="mt-3 grid gap-1.5">
                    {["3", "5", "7", "9"].map((o, i) => (
                      <li key={o} className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[12px] font-medium ${i === 2 ? "anim-opt-pick border-line bg-white" : "border-line bg-white"}`}>
                        <span className="relative flex size-4 items-center justify-center rounded-full border border-line-strong">{i === 2 && <span className="anim-opt-dot size-2 scale-0 rounded-full bg-teal" />}</span>
                        <span className="text-ink-faint">{"ABCD"[i]}</span> {o}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-ink-muted"><span className="rounded-md border border-line px-2 py-1">Mark for review</span><span className="rounded-md bg-oxblood px-3 py-1 text-white">Save &amp; next</span></div>
                </div>
              </div>
            </div>

            {/* the question palette */}
            <div className="layer-3d absolute right-[2%] top-[6%] w-[30%]" style={{ ["--z" as string]: "90px", ["--dx" as string]: "22px", ["--dy" as string]: "12px" }}>
              <div className="animate-float-slow rounded-2xl bg-[#14100c] p-3 shadow-[0_26px_60px_rgba(0,0,0,0.6)] ring-1 ring-white/15">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gold">Palette</p>
                <div className="mt-2 grid grid-cols-5 gap-1">{cells.map((i) => <span key={i} className={`aspect-square rounded-[5px] ${state(i)}`} />)}</div>
                <div className="mt-2.5 flex items-center gap-1.5 text-[9px] text-white/60"><span className="size-2 rounded-sm bg-teal" />Answered<span className="ml-1.5 size-2 rounded-sm bg-gold" />Marked</div>
              </div>
            </div>

            {/* the clock */}
            <div className="layer-3d absolute bottom-[7%] left-[0%] w-[34%]" style={{ ["--z" as string]: "150px", ["--dx" as string]: "34px", ["--dy" as string]: "18px" }}>
              <div className="animate-float rounded-2xl bg-white p-3 text-ink shadow-[0_26px_60px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint">Server-kept clock</p>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <svg viewBox="0 0 80 80" className="size-[52px] flex-none -rotate-90"><circle cx="40" cy="40" r="36" fill="none" stroke="#f0ebe4" strokeWidth="7" /><circle cx="40" cy="40" r="36" fill="none" stroke="#7a1f2b" strokeWidth="7" strokeLinecap="round" strokeDasharray="226" className="anim-ring-run" /></svg>
                  <div><Clock from={clockFrom} className="tnum font-display text-[20px] font-bold leading-none" /><p className="mt-1 flex items-center gap-1 text-[9px] font-semibold text-ink-muted"><Timer className="size-3" />{clockNote ?? (CAT_ON ? "per section" : "60 minutes")}</p></div>
                </div>
              </div>
            </div>

            {/* what you get: a mark lands, and the marking rule */}
            <div className="layer-3d absolute right-[8%] top-[46%]" style={{ ["--z" as string]: "200px", ["--dx" as string]: "44px", ["--dy" as string]: "22px" }}>
              <span className="anim-plus-one flex items-center gap-1.5 rounded-full bg-teal px-3.5 py-2 font-display text-[16px] font-extrabold text-white opacity-0 shadow-[0_12px_30px_rgba(23,102,95,0.55)]"><Check className="size-4" />+1</span>
            </div>
            <div className="layer-3d absolute bottom-[4%] right-[0%] w-[38%]" style={{ ["--z" as string]: "170px", ["--dx" as string]: "38px", ["--dy" as string]: "20px" }}>
              <div className="animate-float-slow rounded-2xl bg-gradient-to-br from-[#E3B35A] to-[#C98F2A] p-3 text-[#16130F] shadow-[0_26px_60px_rgba(0,0,0,0.5)]">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em]">Real marking</p>
                <p className="mt-1 font-display text-[19px] font-extrabold leading-none">{CAT_ON ? "+3 / −1" : "+1 / −0.25"}</p>
                <p className="mt-1 text-[9.5px] font-semibold leading-[1.35] opacity-80">{CAT_ON ? "MCQ and type-in, like CAT" : "Negative marking, like the real exam"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

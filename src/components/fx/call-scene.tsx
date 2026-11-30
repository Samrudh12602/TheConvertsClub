import { Check, Video } from "lucide-react";
import { Clock } from "./clock";

/**
 * The guidance hero's 3D scene: a Zoom-style call window with two tiles, the agenda ticking in, the call clock, and the "link by email" chip,
 * at four depths. Tilted by the stage's CSS variables (see HeroStage). An illustration, hidden from screen readers. Drawn at 520 x 440 and scaled.
 */
export function CallScene({ minutes = 30 }: { minutes?: number }) {
  return (
    <div aria-hidden className="relative mx-auto flex h-[300px] w-full max-w-[560px] justify-center sm:h-[400px] lg:h-[470px]">
      <div className="absolute left-1/2 top-0 h-[440px] w-[520px] origin-top -translate-x-1/2 scale-[0.6] sm:scale-[0.84] lg:scale-100">
        <span className="absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-oxblood/50 blur-[90px] max-sm:blur-[50px]" />
        <span className="anim-spin-slow absolute left-1/2 top-1/2 size-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/35" />
        <span className="anim-spin-slow-rev absolute left-1/2 top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="stage-3d absolute inset-0">
          <div className="rig-3d absolute inset-0">
            <div className="layer-3d absolute inset-x-[2%] inset-y-[6%] rounded-[28px] bg-gradient-to-br from-white/[0.12] to-white/[0.02] ring-1 ring-white/20" style={{ ["--z" as string]: "-30px", ["--dx" as string]: "-6px", ["--dy" as string]: "-4px" }} />

            {/* the call window */}
            <div className="layer-3d absolute left-[4%] top-[8%] w-[68%]" style={{ ["--z" as string]: "30px", ["--dx" as string]: "10px", ["--dy" as string]: "6px" }}>
              <div className="animate-float overflow-hidden rounded-2xl bg-[#14100c] shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5"><span className="flex items-center gap-2 text-[11px] font-semibold text-white"><Video className="size-3.5 text-gold" />One-to-one on Zoom</span><span className="flex items-center gap-1.5 text-[10px] font-semibold text-teal-line"><span className="anim-pulse-soft size-2 rounded-full bg-teal" />Live</span></div>
                <div className="grid grid-cols-2 gap-2.5 p-3">
                  {["You", "Our team"].map((n, i) => (
                    <div key={n} className={`relative flex h-[120px] items-end rounded-xl p-2.5 ${i ? "bg-gradient-to-br from-oxblood to-oxblood-deep" : "bg-gradient-to-br from-white/15 to-white/5"}`}>
                      <span className="absolute left-1/2 top-[42%] flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-[14px] font-bold text-white">{i ? "TC" : "You"}</span>
                      <span className="text-[10.5px] font-semibold text-white/80">{n}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 text-[10.5px] text-white/60"><span>Where you stand · what to do next</span><span className="rounded-md bg-oxblood px-2.5 py-1 font-semibold text-white">Leave with a plan</span></div>
              </div>
            </div>

            {/* the agenda */}
            <div className="layer-3d absolute right-[1%] top-[4%] w-[32%]" style={{ ["--z" as string]: "95px", ["--dx" as string]: "22px", ["--dy" as string]: "12px" }}>
              <div className="animate-float-slow rounded-2xl bg-white p-3.5 text-ink shadow-[0_26px_60px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-oxblood">Agenda</p>
                <ul className="mt-2 space-y-2">{["Where you stand", "Which exam", "Your next step"].map((t, i) => <li key={t} className="flex items-center gap-2 text-[11px] font-semibold" style={{ animation: `tick-in 0.5s ${600 + i * 450}ms both` }}><span className="flex size-4 flex-none items-center justify-center rounded-full bg-teal text-white"><Check className="size-2.5" /></span>{t}</li>)}</ul>
              </div>
            </div>

            {/* the clock */}
            <div className="layer-3d absolute bottom-[8%] left-[0%] w-[30%]" style={{ ["--z" as string]: "150px", ["--dx" as string]: "34px", ["--dy" as string]: "18px" }}>
              <div className="animate-float rounded-2xl bg-white p-3 text-ink shadow-[0_26px_60px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint">Your call</p>
                <Clock from={minutes * 60} className="tnum mt-1 block font-display text-[26px] font-bold leading-none" />
                <p className="mt-1 text-[9.5px] font-semibold text-ink-muted">{minutes} minutes, one-to-one</p>
              </div>
            </div>

            {/* the link */}
            <div className="layer-3d absolute bottom-[6%] right-[2%] w-[42%]" style={{ ["--z" as string]: "190px", ["--dx" as string]: "40px", ["--dy" as string]: "20px" }}>
              <div className="animate-float-slow rounded-2xl bg-gradient-to-br from-[#E3B35A] to-[#C98F2A] p-3 text-[#16130F] shadow-[0_26px_60px_rgba(0,0,0,0.5)]">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em]">We do the scheduling</p>
                <p className="mt-1 font-display text-[16px] font-extrabold leading-tight">Pick two windows. Get the Zoom link.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

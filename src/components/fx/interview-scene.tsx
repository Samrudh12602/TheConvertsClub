import { Check, PhoneCall, Video } from "lucide-react";
import { InstituteLogo, byLiveOrder } from "@/components/site/institute-logo";
import type { Institute } from "@/lib/interview-prep";

/**
 * The home hero's 3D scene once interview prep is open: a mock-interview window, a feedback card, the institute-round packs on sale (with their logos) and the guidance-call
 * price, at different depths and tilted by the stage's CSS variables (see HeroStage). An illustration, not a real session or real feedback, so it is
 * hidden from screen readers and labelled. Drawn at a fixed 520 x 440 and scaled down for narrow screens.
 */
export function InterviewScene({ guidancePrice, institutes = [] }: { guidancePrice?: string; institutes?: Institute[] }) {
  return (
    <div aria-hidden className="relative mx-auto flex h-[300px] w-full max-w-[560px] justify-center sm:h-[400px] lg:h-[470px]">
      <div className="absolute left-1/2 top-0 h-[440px] w-[520px] origin-top -translate-x-1/2 scale-[0.6] sm:scale-[0.84] lg:scale-100">
        <span className="absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-oxblood/50 blur-[90px] max-sm:blur-[50px]" />
        <span className="anim-spin-slow absolute left-1/2 top-1/2 size-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/35" />
        <span className="anim-spin-slow-rev absolute left-1/2 top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="stage-3d absolute inset-0">
          <div className="rig-3d absolute inset-0">
            <div className="layer-3d absolute inset-x-[2%] inset-y-[6%] rounded-[28px] bg-gradient-to-br from-white/[0.12] to-white/[0.02] ring-1 ring-white/20" style={{ ["--z" as string]: "-30px", ["--dx" as string]: "-6px", ["--dy" as string]: "-4px" }} />

            {/* the mock interview window */}
            <div className="layer-3d absolute left-[3%] top-[9%] w-[64%]" style={{ ["--z" as string]: "30px", ["--dx" as string]: "10px", ["--dy" as string]: "6px" }}>
              <div className="animate-float overflow-hidden rounded-2xl bg-[#14100c] text-surface shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5"><span className="flex items-center gap-1.5 text-[10.5px] font-semibold"><Video className="size-3.5 text-gold" />Mock PI · 1 hour</span><span className="flex items-center gap-1.5 text-[10px] font-semibold text-gold"><span className="anim-pulse-soft size-1.5 rounded-full bg-gold" />Live</span></div>
                <div className="grid grid-cols-2 gap-2 p-3">
                  {["You", "Panel"].map((n, i) => <div key={n} className={`relative flex h-[84px] items-end rounded-xl p-2 ${i ? "bg-gradient-to-br from-oxblood to-oxblood-deep" : "bg-gradient-to-br from-white/15 to-white/5"}`}><span className="absolute left-1/2 top-1/2 flex size-9 -translate-x-1/2 -translate-y-[60%] items-center justify-center rounded-full bg-white/20 text-[12px] font-bold">{n[0]}</span><span className="text-[9.5px] font-semibold text-white/85">{n}</span></div>)}
                </div>
                <div className="mx-3 mb-3 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/10"><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gold">Question</p><p className="mt-1 text-[11.5px] font-semibold leading-[1.4]">Walk me through your achievements. Which one are you proudest of, and why?</p></div>
              </div>
            </div>

            {/* the feedback card */}
            <div className="layer-3d absolute right-[1%] top-[5%] w-[33%]" style={{ ["--z" as string]: "90px", ["--dx" as string]: "22px", ["--dy" as string]: "12px" }}>
              <div className="animate-float-slow rounded-2xl bg-surface p-3 text-ink shadow-[0_26px_60px_rgba(0,0,0,0.6)] ring-1 ring-black/10">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-oxblood">Written feedback</p>
                <ul className="mt-2 space-y-1.5">{["Clear, structured answers", "Strong opening on achievements", "Tighten the why-this-institute answer"].map((t, i) => <li key={t} className="flex items-start gap-1.5 text-[10px] font-medium leading-[1.35]"><span className={`mt-0.5 flex size-3.5 flex-none items-center justify-center rounded-full text-white ${i === 2 ? "bg-gold" : "bg-oxblood"}`}><Check className="size-2.5" /></span>{t}</li>)}</ul>
                <p className="mt-2 rounded-md bg-gold-tint px-2 py-1 text-[8.5px] font-semibold text-gold-deep">Illustration</p>
              </div>
            </div>

            {/* the institute-round packs that are on sale, each with its own logo */}
            {institutes.length > 0 && (
              <div className="layer-3d absolute bottom-[8%] left-[0%] w-[46%]" style={{ ["--z" as string]: "150px", ["--dx" as string]: "34px", ["--dy" as string]: "18px" }}>
                <div className="animate-float rounded-2xl bg-[#14100c] p-3 text-surface shadow-[0_26px_60px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gold"><span className="anim-pulse-soft size-1.5 rounded-full bg-gold" />Interview packs live</p>
                  <div className="mt-2 flex gap-1.5">{byLiveOrder(institutes.filter((i) => i.featured)).map((i) => <InstituteLogo key={i.id} i={i} height={15} className="h-9 flex-1 rounded-lg px-1.5 py-0" />)}</div>
                </div>
              </div>
            )}

            <div className="layer-3d absolute right-[8%] top-[47%]" style={{ ["--z" as string]: "200px", ["--dx" as string]: "44px", ["--dy" as string]: "22px" }}>
              <span className="anim-plus-one flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3.5 py-2 font-display text-[14px] font-extrabold text-[#16130F] opacity-0 shadow-[0_12px_30px_rgba(201,143,42,0.5)]"><Check className="size-4" />24h feedback</span>
            </div>
            <div className="layer-3d absolute bottom-[4%] right-[0%] w-[38%]" style={{ ["--z" as string]: "170px", ["--dx" as string]: "38px", ["--dy" as string]: "20px" }}>
              <div className="animate-float-slow rounded-2xl bg-gradient-to-br from-[#E3B35A] to-[#C98F2A] p-3 text-[#16130F] shadow-[0_26px_60px_rgba(0,0,0,0.5)]">
                <p className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em]"><PhoneCall className="size-3" />Guidance call</p>
                <p className="mt-1 font-display text-[22px] font-extrabold leading-none">{guidancePrice || "₹199"}</p>
                <p className="mt-1 text-[9.5px] font-semibold leading-[1.35] opacity-80">30 minutes, one-to-one on Zoom</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

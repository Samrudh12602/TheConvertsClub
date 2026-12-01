import { Lock } from "lucide-react";

/**
 * "Coming soon" as a 3D object: a glass vault plate with a padlock, ringed by four little chips (the things that are opening) that circle it
 * and stay upright. Illustration only, so it is hidden from screen readers. Tilted by the stage's CSS variables (see HeroStage).
 */
export function VaultScene({ chips = ["GD", "PI", "WAT", "SOP"], center }: { chips?: string[]; center?: React.ReactNode }) {
  return (
    <div aria-hidden className="relative mx-auto flex h-[300px] w-full max-w-[520px] items-center justify-center sm:h-[400px] lg:h-[440px]">
      <div className="absolute left-1/2 top-1/2 h-[440px] w-[520px] -translate-x-1/2 -translate-y-1/2 scale-[0.62] sm:scale-[0.85] lg:scale-100">
        <span className="absolute left-1/2 top-1/2 size-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-[90px] max-sm:blur-[50px]" />
        <span className="anim-spin-slow absolute left-1/2 top-1/2 size-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/35" />
        <span className="anim-spin-slow-rev absolute left-1/2 top-1/2 size-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="stage-3d absolute inset-0">
          <div className="rig-3d absolute inset-0">
            <div className="layer-3d absolute left-1/2 top-1/2 size-[250px] -translate-x-1/2 -translate-y-1/2" style={{ ["--z" as string]: "20px", ["--dx" as string]: "8px", ["--dy" as string]: "6px" }}>
              <div className="animate-float flex size-full items-center justify-center rounded-[36px] bg-gradient-to-br from-white/[0.16] to-white/[0.03] shadow-[0_30px_80px_rgba(0,0,0,0.55)] ring-1 ring-white/25">
                <span className="absolute inset-3 rounded-[28px] border border-white/10" />
                {center ?? <span className="anim-shackle flex size-[110px] items-center justify-center rounded-[30px] bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F] shadow-[0_20px_50px_rgba(201,143,42,0.5)]"><Lock className="size-14" strokeWidth={2.2} /></span>}
              </div>
            </div>
            <div className="layer-3d absolute left-1/2 top-1/2 size-[380px] -translate-x-1/2 -translate-y-1/2" style={{ ["--z" as string]: "120px", ["--dx" as string]: "28px", ["--dy" as string]: "16px" }}>
              <div className="anim-spin-38 absolute inset-0">
                {chips.map((c, i) => {
                  const a = (i / chips.length) * Math.PI * 2;
                  return (
                    <span key={c} className="absolute left-1/2 top-1/2" style={{ transform: `translate(calc(-50% + ${Math.round(Math.cos(a) * 190)}px), calc(-50% + ${Math.round(Math.sin(a) * 190)}px))` }}>
                      <span className="anim-spin-38-rev flex size-[58px] items-center justify-center rounded-2xl bg-white font-display text-[17px] font-extrabold text-oxblood shadow-[0_14px_34px_rgba(0,0,0,0.5)] ring-1 ring-black/10">{c}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

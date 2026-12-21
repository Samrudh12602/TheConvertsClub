import { Check, Lock, PhoneCall, Video } from "lucide-react";

export type VisualKey = "exam" | "analysis" | "call" | "rounds" | "locked";

/**
 * The four pictures for the scroll journey. Pure illustration (no fake data presented as real): skeleton lines for the paper, a sample score
 * for the analysis, a call window for the plan, a locked card for what is not open yet. `on` is true while its step is the current one, which
 * is what makes the bars fill and the ticks land.
 */
export function Visual({ k, on }: { k: VisualKey; on: boolean }) {
  if (k === "exam") {
    return (
      <div className="overflow-hidden rounded-3xl bg-surface shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
        <div className="flex items-center justify-between bg-oxblood-deep px-5 py-3"><div className="flex gap-1.5">{["VALR", "Decision Making", "Quant & DI"].map((t, i) => <span key={t} className={`rounded-md px-2.5 py-1 text-[10.5px] font-bold ${i === 0 ? "bg-white text-oxblood-deep" : "bg-white/15 text-white/80"}`}>{t}</span>)}</div><span className="tnum text-[11px] font-bold text-white">47:12</span></div>
        <div className="grid grid-cols-[1fr_auto] gap-5 p-5">
          <div>
            <div className="space-y-2"><span className="block h-2.5 w-[92%] rounded-full bg-line" /><span className="block h-2.5 w-[78%] rounded-full bg-line" /><span className="block h-2.5 w-[60%] rounded-full bg-line" /></div>
            <ul className="mt-4 space-y-2">{[0, 1, 2, 3].map((i) => <li key={i} className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-700 ${on && i === 1 ? "border-teal bg-teal-tint" : "border-line bg-white"}`}><span className={`size-4 rounded-full border-2 transition-colors duration-700 ${on && i === 1 ? "border-teal bg-teal" : "border-line-strong"}`} /><span className="h-2 flex-1 rounded-full bg-line-soft" /></li>)}</ul>
          </div>
          <div className="grid h-fit grid-cols-4 gap-1.5 rounded-xl bg-night p-2.5">{Array.from({ length: 16 }, (_, i) => <span key={i} className={`size-4 rounded-[4px] transition-colors duration-700 ${on && [0, 1, 2, 5, 6, 9].includes(i) ? "bg-teal" : on && i === 7 ? "bg-gold" : "bg-white/15"}`} style={{ transitionDelay: on ? `${i * 70}ms` : "0ms" }} />)}</div>
        </div>
        <div className="flex items-center justify-between border-t border-line bg-white px-5 py-3 text-[11px] font-semibold text-ink-muted"><span>+1 for right · −0.25 for wrong · 0 for skip</span><span className="rounded-md bg-oxblood px-3 py-1.5 text-white">Save &amp; next</span></div>
      </div>
    );
  }
  if (k === "analysis") {
    const bars: [string, number, string][] = [["VALR", 64, "bg-teal"], ["Decision Making", 38, "bg-oxblood"], ["Quant & DI", 52, "bg-gold"]];
    return (
      <div className="overflow-hidden rounded-3xl bg-card shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10">
        <div className="h-1.5 bg-gradient-to-r from-oxblood via-gold to-teal" />
        <div className="p-5">
          <div className="flex items-center justify-between"><p className="type-eyebrow text-oxblood">Sample analysis</p><span className="rounded-full bg-gold-tint px-2.5 py-1 text-[10px] font-semibold text-gold-deep">Illustration</span></div>
          <div className="mt-4 flex items-center gap-5">
            <svg viewBox="0 0 120 120" className="size-[104px] flex-none -rotate-90"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-line-soft)" strokeWidth="12" /><circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-oxblood)" strokeWidth="12" strokeLinecap="round" strokeDasharray="314" strokeDashoffset={on ? 314 * (1 - 0.63) : 314} className="transition-[stroke-dashoffset] duration-[1400ms] ease-out" /></svg>
            <div><p className="tnum font-display text-[34px] font-bold leading-none text-ink">38<span className="text-[16px] text-ink-faint"> / 60</span></p><p className="mt-1.5 text-[12px] text-ink-muted">Accuracy 68% · Attempted 46</p></div>
          </div>
          <p className="mt-5 text-[12px] font-semibold text-ink">By section</p>
          <div className="mt-2 space-y-2.5">{bars.map(([k2, v, c], i) => <div key={k2}><div className="flex justify-between text-[11.5px] text-ink-2"><span>{k2}</span><span className="tnum font-semibold">{v}%</span></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-line-soft"><div className={`h-full origin-left rounded-full ${c} transition-transform duration-1000 ease-out`} style={{ transform: `scaleX(${on ? v / 100 : 0})`, transitionDelay: on ? `${300 + i * 160}ms` : "0ms" }} /></div></div>)}</div>
          <p className="mt-5 text-[12px] font-semibold text-ink">What went wrong</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{["Rushed and wrong · 5", "Long time, still wrong · 4", "Never reached · 8"].map((t) => <span key={t} className="rounded-full bg-oxblood-tint px-2.5 py-1 text-[11px] font-semibold text-oxblood">{t}</span>)}</div>
        </div>
      </div>
    );
  }
  if (k === "call") {
    return (
      <div className="overflow-hidden rounded-3xl bg-[#14100c] text-surface shadow-[0_40px_90px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3"><span className="flex items-center gap-2 text-[12px] font-semibold"><Video className="size-4 text-gold" aria-hidden />One-to-one on Zoom</span><span className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-line"><span className="anim-pulse-soft size-2 rounded-full bg-teal" />30 minutes</span></div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {["You", "Our team"].map((n, i) => <div key={n} className={`relative flex h-28 items-end rounded-2xl p-3 ${i ? "bg-gradient-to-br from-oxblood to-oxblood-deep" : "bg-gradient-to-br from-white/15 to-white/5"}`}><span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-[60%] items-center justify-center rounded-full bg-white/15 text-[15px] font-bold">{i ? "TC" : "You"}</span><span className="text-[11px] font-semibold text-white/80">{n}</span></div>)}
        </div>
        <ul className="space-y-2 px-5 pb-5 pt-1">{["Where you stand, honestly read", "Which exam and attempt make sense", "A clear next step"].map((t, i) => <li key={t} className="flex items-center gap-3 text-[13px] text-dark-text" style={on ? { animation: `tick-in 0.5s ${400 + i * 260}ms both` } : { opacity: 0 }}><span className="flex size-5 flex-none items-center justify-center rounded-full bg-teal text-white"><Check className="size-3" aria-hidden /></span>{t}</li>)}</ul>
        <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] px-5 py-3 text-[11.5px] text-dark-soft"><PhoneCall className="size-3.5 text-gold" aria-hidden />You pick two time windows. We set the time and email the link.</div>
      </div>
    );
  }
  if (k === "rounds") {
    const rows: [string, string, string][] = [["GIM", "Achievers Round", "2 mock PIs · WAT · strategy call"], ["GLIM", "Video + personal interview", "2 full mock interviews"], ["SPJ", "Profile-led interview", "GD · 2 mock PIs · WAT"]];
    return (
      <div className="overflow-hidden rounded-3xl bg-[#14100c] text-surface shadow-[0_40px_90px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3"><span className="flex items-center gap-2 text-[12px] font-semibold"><Video className="size-4 text-gold" aria-hidden />Interview prep packs</span><span className="text-[11px] font-semibold text-teal-line">Written feedback in 24 hours</span></div>
        <ul className="space-y-2.5 p-4">
          {rows.map(([m, t, b], i) => (
            <li key={m} className="flex items-center gap-3.5 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10" style={on ? { animation: `tick-in 0.5s ${300 + i * 260}ms both` } : { opacity: 0 }}>
              <span className="flex size-12 flex-none items-center justify-center rounded-xl bg-white font-display text-[14px] font-extrabold text-oxblood">{m}</span>
              <span className="min-w-0"><span className="block font-display text-[16px] font-bold leading-tight">{t}</span><span className="block text-[12px] text-dark-soft">{b}</span></span>
              <Check className="ml-auto size-5 flex-none text-teal-line" aria-hidden />
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] px-5 py-3 text-[11.5px] text-dark-soft"><PhoneCall className="size-3.5 text-gold" aria-hidden />Plus packs for freshers, work-ex, GD, PI, WAT and SOP.</div>
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-gold/50 bg-gradient-to-br from-[#2a2012] to-[#14100c] p-8 text-center text-surface shadow-[0_40px_90px_rgba(0,0,0,0.5)]">
      <span aria-hidden className="anim-shine absolute inset-y-0 left-0 w-1/4 bg-white/10 blur-md" />
      <span className="relative mx-auto flex size-16 items-center justify-center rounded-2xl bg-gold/20 text-gold ring-1 ring-gold/40"><Lock className="size-7" aria-hidden /></span>
      <p className="relative mt-5 font-display text-[24px] font-bold leading-tight">Interview preparation</p>
      <p className="relative mx-auto mt-2 max-w-[30ch] text-[13px] leading-[1.6] text-dark-soft">Group discussion and personal interview practice. It opens soon.</p>
      <span className="relative mt-5 inline-block rounded-full bg-gold px-4 py-1.5 text-[11.5px] font-bold text-white">Coming soon</span>
    </div>
  );
}

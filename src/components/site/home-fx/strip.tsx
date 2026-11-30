import { Count } from "@/components/mocks/analysis/count";
import { CAT_ON, EXAMS_LABEL } from "@/lib/cat";

const FACTS = ["The real exam screen", "Server-kept clock", "Negative marking, as in the real exam", "Every question solved", "Where your marks went, sorted for you", "Original papers, never leaked", "One-to-one calls on Zoom", "Section and topic analysis", "A detailed PDF after every mock"];

/** A slow ticker of what is true of every mock, right under the hero. Pauses on hover. */
export function FactTicker() {
  const row = [...FACTS, ...FACTS];
  return (
    <div className="group relative overflow-hidden border-y border-white/10 bg-white/[0.03] py-4 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]" aria-label={FACTS.join(", ")}>
      <ul aria-hidden className="flex w-max animate-marquee gap-10 group-hover:[animation-play-state:paused]">
        {row.map((t, i) => <li key={i} className="flex flex-none items-center gap-10 whitespace-nowrap font-display text-[15px] font-bold text-dark-text">{t}<span className="size-1.5 rounded-full bg-gold shadow-[0_0_10px_rgba(227,179,90,0.9)]" /></li>)}
      </ul>
    </div>
  );
}

/** Four numbers that are facts about the product, counting up as they arrive. `live` is how many mocks are open right now. */
export function StatsBand({ live }: { live: number }) {
  const items: { v: number; label: string; sub: string }[] = [
    { v: live, label: "full-length mocks open now", sub: EXAMS_LABEL },
    { v: 60, label: "questions, 60 minutes", sub: "SNAP, on the real screen" },
    { v: 95, label: "questions, 3 hours", sub: "XAT, with Decision Making" },
    { v: CAT_ON ? 3 : 2, label: "free test mocks to begin", sub: "One per exam. No card." },
  ];
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((s) => (
        <li key={s.label} className="glass-dark beam relative overflow-hidden rounded-3xl px-5 py-7 text-center ring-1 ring-white/10 sm:py-9">
          <p className="bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[48px] font-extrabold leading-none text-transparent sm:text-[64px]"><Count value={s.v} /></p>
          <p className="mt-3 text-[13px] font-semibold text-surface">{s.label}</p>
          <p className="mt-0.5 text-[11.5px] text-dark-muted">{s.sub}</p>
        </li>
      ))}
    </ul>
  );
}

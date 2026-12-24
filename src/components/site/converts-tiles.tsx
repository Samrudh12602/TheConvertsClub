import { CountUp, Reveal } from "@/components/ui/motion";
import { LAST_SEASON_CONVERTS } from "@/lib/owner-profile";

/** Calls converted last season, a tile for each B-school. Shown on the Mentors and Results pages. */
export function ConvertsTiles() {
  return (
    <ul className="flex flex-wrap justify-center gap-4">
      {LAST_SEASON_CONVERTS.map((c, i) => (
        <Reveal key={c.school} as="li" delay={i * 70} className="w-[calc(50%-8px)] sm:w-[200px]">
          <div className="glass-dark flex h-full flex-col items-center gap-2 rounded-3xl px-4 py-6 text-center ring-1 ring-gold/30">
            <p className="tnum bg-gradient-to-b from-white to-[#e3b35a] bg-clip-text font-display text-[46px] font-extrabold leading-none text-transparent"><CountUp value={c.n} />+</p>
            <p className="text-[13.5px] font-semibold leading-[1.4] text-surface">{c.school}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

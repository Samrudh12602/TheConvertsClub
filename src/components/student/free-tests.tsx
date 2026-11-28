import { ArrowRight, Gift } from "lucide-react";
import { OpenExamButton } from "@/components/mocks/open-exam";
import { ButtonLink } from "@/components/ui/button";
import { CAT_ON } from "@/lib/cat";
import { listMocksFor } from "@/server/mocks";

const ORDER = ["SNAP", "CAT", "XAT"];

/**
 * The free test mock of each exam, for every logged-in student: one full-length mock per exam with the whole analysis, no payment. A test mock is
 * not a holding: taking it does not unlock the series or earn a returning-student price.
 */
export async function FreeTestMocks({ userId, title = "Try a full mock free", hideDone = false }: { userId: string; title?: string; /** Leave out the ones already finished (for a student who has moved on to paid mocks). */ hideDone?: boolean }) {
  const { mocks } = await listMocksFor(userId, new Date(), { onlyMine: true });
  const tests = mocks.filter((m) => m.isTest && m.released && (CAT_ON || m.exam !== "CAT" || m.attempt) && !(hideDone && m.attempt?.status === "SUBMITTED")).sort((a, b) => ORDER.indexOf(a.exam) - ORDER.indexOf(b.exam));
  if (tests.length === 0) return null;
  return (
    <section aria-label={title} className="overflow-hidden rounded-2xl bg-night p-5 text-surface shadow-lift ring-1 ring-white/5">
      <p className="type-eyebrow flex items-center gap-1.5 text-gold"><Gift className="size-3.5" aria-hidden />Free test mocks</p>
      <h2 className="mt-1.5 font-display text-[20px] font-bold leading-[1.2]">{title}</h2>
      <p className="mt-1.5 max-w-[62ch] text-[12.5px] leading-[1.6] text-dark-soft">One full-length mock for each exam, on the real exam screen, with the complete analysis and solutions. No payment. When you are convinced, the full packs are below.</p>
      <ul className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
        {tests.map((m) => {
          const a = m.attempt;
          return (
            <li key={m.id} className="flex flex-col gap-2 rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-2"><p className="font-display text-[20px] font-bold leading-none">{m.exam} test mock</p><span className="rounded-full bg-gold px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide text-night">Free</span></div>
              <p className="text-[12px] leading-[1.5] text-dark-soft">{m.questions} questions · {m.durationMin} minutes{m.lastPartMin ? ", General Knowledge optional" : ""}</p>
              <div className="mt-auto pt-2">
                {a?.status === "SUBMITTED" ? <ButtonLink href={`/student/mocks/${a.id}`} variant="onDark">View analysis <ArrowRight className="size-4" aria-hidden /></ButtonLink>
                  : a?.status === "IN_PROGRESS" ? <OpenExamButton slug={m.slug} variant="onDark">Continue the exam</OpenExamButton>
                  : m.canStart ? <OpenExamButton slug={m.slug} variant="onDark">Start free test</OpenExamButton> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

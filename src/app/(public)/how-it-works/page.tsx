import { ComingSoon } from "@/components/site/snap-sections";
import { gatedMetadata, gdpiComingSoon } from "@/server/site-mode";
import type { Metadata } from "next";
import { DarkPage } from "@/components/fx/dark-page";
import { Reveal } from "@/components/ui/motion";
import { steps as getSteps } from "@/lib/content";

export const generateMetadata = (): Promise<Metadata> => gatedMetadata({
  title: "How it works",
  description: "Buy, tell us about your profile, pick a slot, sit the mock, read the feedback.",
});
export const dynamic = "force-dynamic";

export default async function HowItWorksPage() {
  if (await gdpiComingSoon()) return <ComingSoon what="How GDPI prep works" />;
  const steps = await getSteps();
  return (
    <DarkPage narrow eyebrow="How it works" lines={[{ text: "From paying to" }, { text: "feedback you can use.", accent: true }]} sub="Five steps. No call with a counsellor first.">
      <ol className="relative flex flex-col gap-6">
        <span aria-hidden className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-gold/70 via-gold/25 to-transparent sm:left-[35px]" />
        {steps.map((s, i) => (
          <Reveal key={s.n} as="li" delay={i * 60}>
            <div className="relative flex gap-5 sm:gap-7">
              <span aria-hidden className="relative z-10 flex size-14 flex-none items-center justify-center rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] font-display text-[20px] font-extrabold text-[#16130F] shadow-[0_10px_30px_rgba(201,143,42,0.45)] sm:size-[70px] sm:text-[24px]">{s.n}</span>
              <div className="glass-dark min-w-0 flex-1 rounded-3xl p-5 ring-1 ring-white/10 sm:p-6">
                <h2 className="font-display text-[20px] font-bold leading-[1.25] text-surface"><span className="sr-only">Step {Number(s.n)}: </span>{s.title}</h2>
                <p className="mt-2 text-pretty text-[14.5px] leading-[1.7] text-dark-soft">{s.body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </DarkPage>
  );
}

import type { Metadata } from "next";
import { Mic } from "lucide-react";
import { DarkPage } from "@/components/fx/dark-page";
import { PracticeRoom } from "@/components/site/practice-room";
import { ButtonLink } from "@/components/ui/button";
import { getProducts } from "@/lib/catalog";
import { priceView } from "@/lib/pricing";
import { formatPaise } from "@/lib/money";

export const metadata: Metadata = { title: "Free PI practice room", description: "Practise personal interview questions free: timer, self-recording that stays on your device, and a checklist for each answer." };
export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const mock = (await getProducts()).find((p) => p.slug === "mock-pi");
  return (
    <DarkPage eyebrow="Free, no sign-in" icon={<Mic className="size-3.5" aria-hidden />} lines={[{ text: "The practice" }, { text: "room.", accent: true }]} sub="Draw a question, take thirty seconds, answer out loud. Record yourself if you like: nothing is uploaded or saved by us." narrow>
      <PracticeRoom />
      <div className="text-center">
        <p className="mx-auto max-w-[46ch] text-[15px] leading-[1.7] text-dark-soft">A recording can&apos;t interrupt you or ask the follow-up. A mentor who converted can.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/packages" size="lg" className="min-h-[54px] rounded-2xl px-7" data-track="practice_packs">{mock ? `Book a mock PI · ${formatPaise(priceView(mock).payablePaise)}` : "See interview prep"}</ButtonLink>
          <ButtonLink href="/free-call" variant="secondary" size="lg" className="min-h-[54px] rounded-2xl border-white/25 bg-white/10 px-6 text-surface hover:border-white/40 hover:bg-white/15 hover:text-surface" data-track="practice_free_call">Free 15-minute call</ButtonLink>
        </div>
      </div>
    </DarkPage>
  );
}

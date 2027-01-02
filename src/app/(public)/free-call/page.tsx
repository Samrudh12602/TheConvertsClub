import type { Metadata } from "next";
import { PhoneCall } from "lucide-react";
import { DarkPage } from "@/components/fx/dark-page";
import { FreeCallForm } from "@/components/site/free-call-form";
import { Reveal } from "@/components/ui/motion";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Free 15-minute call", description: "Not sure where to start? Ask for a free 15-minute call about your calls, your profile or which pack fits." };
export const dynamic = "force-dynamic";

const ASK = ["Which of your calls to prepare for first", "What your profile will be questioned on", "Whether you need a pack, one session or nothing yet", "How mocks, GDs and reviews work here"];

export default async function FreeCallPage() {
  const user = await currentUser();
  return (
    <DarkPage eyebrow="Free, no payment" icon={<PhoneCall className="size-3.5" aria-hidden />} lines={[{ text: "Talk first." }, { text: "Pay later.", accent: true }]} sub="A free 15-minute call with our team. Tell us your calls and your worries, and get a straight answer about what to do next.">
      <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <ul className="glass-dark rounded-3xl p-6 text-[14px] leading-[1.65] text-dark-soft ring-1 ring-white/10">
            <li className="font-display text-[17px] font-bold text-surface">Ask us about</li>
            {ASK.map((t) => <li key={t} className="mt-3 flex gap-3"><span aria-hidden className="mt-[9px] size-1.5 flex-none rounded-full bg-gold" />{t}</li>)}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <div className="rounded-3xl bg-card p-6 shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10 sm:p-8">
            <FreeCallForm defaultName={user?.name?.replace(/\s*\(demo.*?\)/, "") ?? ""} defaultEmail={user && !user.isDemo ? user.email : ""} />
          </div>
        </Reveal>
      </div>
    </DarkPage>
  );
}

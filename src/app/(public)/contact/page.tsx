import type { Metadata } from "next";
import { Mail, MessageSquareText } from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { DarkPage } from "@/components/fx/dark-page";
import { Envelope } from "@/components/fx/envelope";
import { VaultScene } from "@/components/fx/vault-scene";
import { Reveal } from "@/components/ui/motion";
import { currentUser } from "@/server/session";
import { BUSINESS } from "@/lib/business";

export const metadata: Metadata = { title: "Contact", description: "Questions about payments, booking or mentoring? Message the team." };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const user = await currentUser();
  return (
    <DarkPage
      eyebrow="Contact"
      icon={<MessageSquareText className="size-3.5" aria-hidden />}
      lines={[{ text: "Talk to" }, { text: "us.", accent: true }]}
      sub="A real person reads every message. Payment or booking trouble? Include your order number or the session time and we'll sort it out."
      scene={<VaultScene chips={["?", "₹", "✓", "@"]} center={<div className="scale-[1.6]"><Envelope /></div>} />}
      rail={[]}
    >
      <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal className="flex flex-col gap-5">
          <div className="glass-dark rounded-3xl p-6 ring-1 ring-white/10">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold"><Mail className="size-4" aria-hidden />Email</p>
            <p className="mt-2 break-all font-display text-[20px] font-bold"><a href={`mailto:${BUSINESS.supportEmail}`} className="text-surface no-underline hover:text-gold hover:no-underline">{BUSINESS.supportEmail}</a></p>
          </div>
          <ul className="glass-dark rounded-3xl p-6 text-[14px] leading-[1.65] text-dark-soft ring-1 ring-white/10">
            <li className="font-display text-[17px] font-bold text-surface">It helps if you include</li>
            {["Your order number, for payment questions", "The session time, for booking questions", "A screenshot, if something is not working"].map((t) => <li key={t} className="mt-3 flex gap-3"><span aria-hidden className="mt-[9px] size-1.5 flex-none rounded-full bg-gold" />{t}</li>)}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <div className="rounded-3xl bg-card p-6 shadow-[0_40px_90px_rgba(0,0,0,0.5)] ring-1 ring-black/10 sm:p-8">
            <h2 className="mb-5 font-display text-[22px] font-bold text-ink">Send us a message</h2>
            <ContactForm defaultName={user?.name?.replace(/\s*\(demo.*?\)/, "") ?? ""} defaultEmail={user && !user.isDemo ? user.email : ""} />
          </div>
        </Reveal>
      </div>
    </DarkPage>
  );
}

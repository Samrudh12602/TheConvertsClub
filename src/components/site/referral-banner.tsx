import { Check } from "lucide-react";
import { ReferralBox } from "@/components/site/referral-box";
import { getReferral } from "@/server/referral";

/**
 * Once the visitor has entered a mentor's code, says so (a lower price never looks like a mystery) and lets them remove it.
 * Before that, optionally offers the box to enter one. No code is ever applied or shown unless they typed it.
 * `tone="dark"` is the version for the dark pages: a ticket to type the code into, and a green ticket once it is applied.
 */
export async function ReferralBanner({ next = "/packages", offerBox = false, tone = "light" }: { next?: string; offerBox?: boolean; tone?: "light" | "dark" }) {
  const ref = await getReferral();
  if (!ref) return offerBox ? <ReferralBox tone={tone} /> : null;
  if (tone === "dark") {
    return (
      <div role="status" className="relative mx-auto flex w-full max-w-[780px] flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-br from-gold/20 to-gold/5 px-5 py-4 ring-1 ring-gold/50">
        <span className="flex items-center gap-3.5">
          <span className="flex size-10 flex-none items-center justify-center rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] text-[#16130F]"><Check className="size-5" aria-hidden /></span>
          <span className="text-[13.5px] leading-[1.5] text-surface"><strong className="font-display text-[16px]">Code <span className="tnum tracking-[0.08em] text-gold">{ref.code}</span> applied</strong><br /><span className="text-dark-soft">From {ref.mentorFirst}. Prices below show what you pay with it.</span></span>
        </span>
        <a href={`/api/referral/clear?next=${encodeURIComponent(next)}`} className="rounded-lg px-3 py-2 text-[13px] font-semibold text-surface underline underline-offset-4 hover:bg-white/10">Remove</a>
      </div>
    );
  }
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-green/20 bg-green-tint px-4 py-3 text-[12.5px] leading-[1.5] text-green">
      <span>
        <strong>Your code {ref.code} (from {ref.mentorFirst}) is applied.</strong> Prices below show what you pay with it.
      </span>
      <a href={`/api/referral/clear?next=${encodeURIComponent(next)}`} className="font-semibold underline">Remove</a>
    </div>
  );
}

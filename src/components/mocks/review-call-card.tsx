import Link from "next/link";
import { PhoneCall } from "lucide-react";

/**
 * Offered under the score of every finished mock: a short one-to-one call to go through it. It is only shown while the product is switched on
 * (Admin > Products). A student who has already paid for one and not had it is sent to pick their time instead of being sold a second.
 */
export function ReviewCallCard({ price, minutes, mockTitle, open }: { price: string; minutes: number; mockTitle: string; open: boolean }) {
  return (
    <section aria-label="Review this mock on a call" className="relative overflow-hidden rounded-2xl border border-gold-line bg-gradient-to-br from-gold-tint via-white to-white p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5 sm:flex-1">
          <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-gold text-white shadow-glow"><PhoneCall className="size-5" aria-hidden /></span>
          <div className="min-w-0">
            <h2 className="font-display text-[18px] font-bold leading-tight text-ink">{open ? "Your review call is paid for. Pick your time" : "Go through this mock on a call"}</h2>
            <p className="mt-1 max-w-[58ch] text-[13px] leading-[1.6] text-ink-muted">
              {open
                ? "Choose two time windows and we set the exact time. We will go through your latest mock together."
                : `A ${minutes}-minute one-to-one Zoom call on ${mockTitle}: where your marks went, what to fix first, and what to do before the real exam.`}
            </p>
          </div>
        </div>
        <Link href={open ? "/student/guidance" : "/checkout?product=review-call"} data-track="review_call_cta" className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-6 sm:w-auto sm:flex-none text-[14px] font-semibold text-white no-underline shadow-glow hover:brightness-110 hover:no-underline">
          {open ? "Pick my time" : `Book a ${minutes}-min call · ${price}`}
        </Link>
      </div>
    </section>
  );
}

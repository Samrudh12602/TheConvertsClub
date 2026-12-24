import { CheckCheck } from "lucide-react";
import type { Review } from "@/lib/reviews";

/** One student's messages as chat bubbles, with what it was about on top. */
export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="glass-dark flex h-full flex-col rounded-3xl p-5 ring-1 ring-gold/25">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-gradient-to-b from-[#E3B35A] to-[#C98F2A] px-3 py-1.5 text-[11px] font-extrabold uppercase leading-none tracking-wide text-[#16130F]">{review.tag}</span>
        {review.when && <span className="text-[11.5px] font-medium text-dark-muted">{review.when}</span>}
        {review.name && <span className="mt-1 flex w-full items-center gap-2.5"><span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-gold/20 font-display text-[15px] font-extrabold text-gold ring-1 ring-gold/40">{review.name[0]}</span><span className="font-display text-[17px] font-bold leading-none text-surface">{review.name}</span></span>}
      </figcaption>
      <blockquote className="mt-4 flex flex-1 flex-col items-start gap-2">
        {review.messages.map((m) => <p key={m} className="max-w-[95%] rounded-2xl rounded-tl-md bg-white/10 px-4 py-2.5 text-[14.5px] leading-[1.6] text-surface">{m}</p>)}
      </blockquote>
      <p className="mt-3 flex items-center justify-end gap-1 text-[11px] text-dark-muted"><CheckCheck className="size-3.5 text-gold" aria-hidden />Student&apos;s message</p>
    </figure>
  );
}

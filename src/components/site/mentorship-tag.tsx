import { MessageCircle } from "lucide-react";
import clsx from "clsx";
import { MENTORSHIP_TAG, hasMentorship } from "@/lib/interview-prep";

/** The "WhatsApp + chat mentorship" tag shown on every pack that includes it (not on single sessions). Renders nothing when the pack does not have it. */
export function MentorshipTag({ includes, className }: { includes: readonly string[]; className?: string }) {
  if (!hasMentorship(includes)) return null;
  return (
    <span className={clsx("inline-flex w-fit items-center gap-1.5 max-w-full rounded-full bg-white/10 px-2.5 py-1.5 text-[10.5px] font-bold leading-tight text-surface ring-1 ring-white/25", className)}>
      <MessageCircle className="size-3.5 flex-none text-gold" aria-hidden />{MENTORSHIP_TAG}
    </span>
  );
}

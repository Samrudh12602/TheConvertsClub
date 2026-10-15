import Link from "next/link";
import { CalendarClock, PhoneCall, Video } from "lucide-react";
import { slotFull } from "@/lib/guidance-slots";
import type { GuidanceCall } from "@/server/guidance-booking";

const fmtAt = (iso: string) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)) + " IST";

function line(c: GuidanceCall): { text: string; cta: string } {
  switch (c.status) {
    case "NEEDS_SLOTS": return { text: "Pick two 2-hour windows that suit you. You'll be emailed once we select a time and send the Zoom link.", cta: "Choose my times" };
    case "SLOTS_SENT": return { text: `We have your windows (${c.proposedSlots.map((s) => slotFull(new Date(s))).join(" or ")}). You'll be emailed the exact time and Zoom link.`, cta: "View" };
    case "TIME_SET": return { text: `Set for ${c.scheduledAt ? fmtAt(c.scheduledAt) : "a time"}. Please confirm it, or suggest a change.`, cta: "Confirm or change" };
    case "CONFIRMED": return { text: `Confirmed for ${c.scheduledAt ? fmtAt(c.scheduledAt) : "your time"}. Your Zoom link is on the next screen.`, cta: "Open the details" };
    case "CHANGE_ASKED": return { text: "We have your change request and will email you a new time.", cta: "View" };
    default: return { text: "", cta: "" };
  }
}

/** For a student who bought a guidance or strategy call: where it is, and the one thing to do next. */
export function GuidanceCard({ calls }: { calls: GuidanceCall[] }) {
  const open = calls.filter((c) => c.status !== "DONE" && c.status !== "CANCELLED");
  if (!open.length) return null;
  return (
    <section className="relative overflow-hidden rounded-2xl border border-gold-line bg-gradient-to-br from-gold-tint via-white to-oxblood-tint p-5 shadow-card" aria-label="Your guidance call">
      <div className="flex items-start gap-3.5">
        <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-gold text-white shadow-glow">{open[0].status === "TIME_SET" || open[0].status === "CONFIRMED" ? <Video className="size-5" aria-hidden /> : open[0].status === "NEEDS_SLOTS" ? <CalendarClock className="size-5" aria-hidden /> : <PhoneCall className="size-5" aria-hidden />}</span>
        <div className="min-w-0 flex-1">
          <p className="type-eyebrow text-gold-deep">My guidance call</p>
          <ul className="mt-1 flex flex-col gap-3">
            {open.map((c) => {
              const l = line(c);
              return (
                <li key={c.orderId}>
                  <h2 className="font-display text-[18px] font-bold leading-[1.25] text-ink">{c.product}</h2>
                  <p className="mt-1 text-[12.5px] leading-[1.6] text-ink-muted">{l.text}</p>
                  <Link href="/student/guidance" className="mt-2.5 inline-flex min-h-10 items-center rounded-lg bg-brand px-4 text-[12.5px] font-semibold text-white no-underline shadow-glow hover:no-underline">{l.cta}</Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

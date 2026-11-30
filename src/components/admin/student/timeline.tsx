import Link from "next/link";
import clsx from "clsx";
import { Check, CreditCard, FileCheck2, Mail, MessageCircle, UserRound, Video } from "lucide-react";
import { KIND_LABEL, type TimelineEvent, type TimelineKind } from "@/server/student-timeline";

const IST = "Asia/Kolkata";
const ICON: Record<TimelineKind, typeof Mail> = { account: UserRound, mock: FileCheck2, payment: CreditCard, service: Video, email: Mail, chat: MessageCircle };
const DOT: Record<TimelineEvent["tone"], string> = { green: "bg-teal-tint text-teal", amber: "bg-gold-tint text-gold-deep", oxblood: "bg-oxblood-tint text-oxblood", indigo: "bg-indigo-tint text-indigo", stone: "bg-line-soft text-ink-2" };
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST });
const dayLabel = (d: Date, now: Date) => {
  if (dayKey(d) === dayKey(now)) return "Today";
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86_400_000))) return "Yesterday";
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: IST });
};
const clock = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).toUpperCase();

/** Five steps from signing up to buying, each with the exact date it happened (or what is still to come). */
export function JourneyStrip({ steps }: { steps: { label: string; at: Date | null }[] }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-5" aria-label="Journey">
      {steps.map((s, i) => (
        <li key={s.label} className={clsx("rounded-xl border px-3 py-2.5", s.at ? "border-teal/30 bg-teal-tint/60" : "border-line bg-surface")}>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
            <span className={clsx("flex size-4 items-center justify-center rounded-full text-[9px]", s.at ? "bg-teal text-white" : "bg-line text-ink-faint")}>{s.at ? <Check className="size-3" aria-hidden /> : i + 1}</span>{s.label}
          </p>
          <p className={clsx("mt-1.5 text-[12.5px] leading-[1.35]", s.at ? "font-semibold text-ink" : "text-ink-faint")}>
            {s.at ? <>{s.at.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: IST })}<span className="block text-[11px] font-normal text-ink-muted">{clock(s.at)} IST</span></> : "Not yet"}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** Everything that happened to this student, newest first, grouped by day, with filter chips. */
export function StudentTimeline({ id, events, kind, now }: { id: string; events: TimelineEvent[]; kind?: TimelineKind; now: Date }) {
  const shown = kind ? events.filter((e) => e.kind === kind) : events;
  const kinds = Object.keys(KIND_LABEL) as TimelineKind[];
  const count = (k: TimelineKind) => events.filter((e) => e.kind === k).length;
  const chip = (active: boolean) => clsx("whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold leading-none no-underline hover:no-underline", active ? "bg-ink text-white" : "border border-line bg-card text-ink-muted hover:border-ink");
  return (
    <div>
      <nav aria-label="Filter timeline" className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
        <Link href={`/admin/students/${id}?tab=timeline`} prefetch={false} className={chip(!kind)}>Everything <span className={!kind ? "text-white/70" : "text-ink-faint"}>{events.length}</span></Link>
        {kinds.filter((k) => count(k) > 0).map((k) => <Link key={k} href={`/admin/students/${id}?tab=timeline&kind=${k}`} prefetch={false} className={chip(kind === k)}>{KIND_LABEL[k]} <span className={kind === k ? "text-white/70" : "text-ink-faint"}>{count(k)}</span></Link>)}
      </nav>
      {shown.length === 0 ? <p className="py-8 text-center text-[13px] text-ink-faint">Nothing here yet.</p> : (
        <ol className="flex flex-col">
          {shown.map((e, i) => {
            const newDay = i === 0 || dayKey(e.at) !== dayKey(shown[i - 1].at);
            const Icon = ICON[e.kind];
            return (
              <li key={`${e.at.toISOString()}-${i}`}>
                {newDay && <p className="mb-2 mt-5 border-b border-line-soft pb-1.5 text-[11.5px] font-bold uppercase tracking-wide text-ink-muted first:mt-0">{dayLabel(e.at, now)}</p>}
                <div className="flex items-start gap-3 py-2">
                  <span className="tnum w-[68px] flex-none pt-1 text-right text-[11.5px] leading-tight text-ink-faint">{clock(e.at)}</span>
                  <span className={clsx("flex size-7 flex-none items-center justify-center rounded-full [&>svg]:size-3.5", DOT[e.tone])}><Icon aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium leading-snug text-ink">{e.title}</span>
                    {e.detail && <span className="mt-0.5 block text-[12px] leading-[1.5] text-ink-muted">{e.detail}</span>}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-4 text-[11px] text-ink-faint">All times are IST. Logins by link are recorded once, when the link is first opened.</p>
    </div>
  );
}

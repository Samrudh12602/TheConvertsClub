import Link from "next/link";
import { Timer } from "lucide-react";
import { Avatar, Panel } from "@/components/portal/ui";
import { QuietRefresh } from "@/components/admin/quiet-refresh";
import type { RunningMock } from "@/server/admin-metrics";

const IST = "Asia/Kolkata";
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).toUpperCase();
const day = (iso: string, now: Date) => {
  const k = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST });
  return k(new Date(iso)) === k(now) ? "" : `${new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: IST })}, `;
};
const left = (endsAt: string, now: Date) => {
  const m = Math.max(0, Math.round((new Date(endsAt).getTime() - now.getTime()) / 60_000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min left` : `${m} min left`;
};

/** Mocks being sat right now, with when each began and when its clock runs out; plus the ones left unfinished in the last 24 hours. */
export function RunningMocks({ running, lapsed, now }: { running: RunningMock[]; lapsed: RunningMock[]; now: Date }) {
  return (
    <Panel title={<span className="inline-flex items-center gap-2"><Timer className="size-4 text-oxblood" aria-hidden />Mocks running right now <span className="tnum rounded-full bg-oxblood-tint px-2 py-0.5 text-[11px] text-oxblood">{running.length}</span></span>} flush={false}>
      <QuietRefresh />
      {running.length === 0 ? <p className="py-3 text-center text-[12.5px] text-ink-faint">Nobody is taking a mock at this moment. This list updates by itself.</p> : (
        <ul>
          {running.map((r) => (
            <li key={r.attemptId} className="border-b border-line-soft last:border-b-0">
              <Link href={`/admin/students/${r.userId}?tab=timeline`} prefetch={false} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-inherit no-underline hover:no-underline">
                <Avatar name={r.name} size={34} />
                <span className="min-w-[160px] flex-1"><span className="block truncate text-[13px] font-semibold text-ink">{r.name}</span><span className="block truncate text-[11.5px] text-ink-faint">{r.mock}</span></span>
                <span className="text-[12px] leading-[1.45] text-ink-muted"><span className="block">Started {day(r.startedAt, now)}{clock(r.startedAt)}</span><span className="block">Ends {day(r.endsAt, now)}{clock(r.endsAt)} IST</span></span>
                <span className="tnum rounded-full bg-gold-tint px-3 py-1.5 text-[12px] font-bold text-gold-deep">{left(r.endsAt, now)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {lapsed.length > 0 && (
        <div className="mt-3 border-t border-line pt-3">
          <p className="mb-1.5 text-[11.5px] font-bold uppercase tracking-wide text-ink-faint">Started but not finished, last 24 hours</p>
          <ul>
            {lapsed.map((r) => (
              <li key={r.attemptId} className="py-1.5 text-[12.5px] text-ink-muted">
                <Link href={`/admin/students/${r.userId}?tab=timeline`} prefetch={false} className="font-semibold">{r.name}</Link> · {r.mock} · started {day(r.startedAt, now)}{clock(r.startedAt)}, time ran out {day(r.endsAt, now)}{clock(r.endsAt)} without submitting
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

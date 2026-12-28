"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { Flash } from "@/components/portal/ui";
import { requestSessionAction } from "@/app/student/actions";
import { HOURS, REQUEST_DAYS_AHEAD, hourLabel, requestInstant } from "@/lib/request-times";
import { istDate } from "@/lib/guidance-slots";
import { nowMs } from "@/lib/datetime";

const TYPES = [["MOCK_PI", "Mock PI", "PI"], ["STRATEGY_CALL", "Strategy call", "STRATEGY"], ["GUIDANCE", "Guidance call", "GUIDANCE"], ["PI_DIRECT", "One-to-one mock interview", "PI_DIRECT"], ["TRIAL_PI", "Trial mock PI", "TRIAL_PI"], ["PANEL_PI", "Panel PI · 3 panelists", "PANEL_PI"]] as const;
const FOCUS = [["HR_PROFILE", "HR / profile"], ["ACADEMICS", "Academics"], ["STRESS", "Stress"], ["INSTITUTE_FINAL", "Institute final"], ["CURRENT_AFFAIRS", "Current affairs"], ["CROSS_QUESTIONING", "Cross-questioning"]] as const;
const input = "min-h-12 w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink md:text-[13.5px]";

interface Props {
  credits: Record<string, number>;
  reschedule?: { sessionId: string; type: string; focus: string | null; label: string };
  initialType?: string;
  initialFocus?: string;
  minLeadHours: number;
}

/** Ask for a session: pick two 1-hour times between 10 am and midnight. We confirm one by email. */
export function RequestFlow({ credits, reschedule, initialType, initialFocus, minLeadHours }: Props) {
  const router = useRouter();
  const available = TYPES.filter(([, , k]) => (credits[k] ?? 0) > 0);
  const [type, setType] = useState<string>(reschedule?.type ?? available.find(([t]) => t === initialType)?.[0] ?? available[0]?.[0] ?? "MOCK_PI");
  const [focus, setFocus] = useState<string>(reschedule?.focus ?? initialFocus ?? "HR_PROFILE");
  const [times, setTimes] = useState([{ date: "", hour: "19" }, { date: "", hour: "20" }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [range] = useState(() => ({ min: istDate(new Date(nowMs())), max: istDate(new Date(nowMs() + REQUEST_DAYS_AHEAD * 86_400_000)) }));

  if (!reschedule && available.length === 0) {
    return <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center text-[13.5px] text-ink-muted">You have no sessions left to book. <Link href="/packages" className="font-semibold">See the packs</Link></div>;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (times.some((t) => !t.date)) { setError("Choose a date for both times."); return; }
    setBusy(true);
    const [first, second] = times.map((t) => requestInstant(t.date, Number(t.hour)).toISOString());
    const r = await requestSessionAction(type, type === "MOCK_PI" ? focus : null, first, second, reschedule?.sessionId);
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    router.push(`/student/sessions/${r.sessionId}?booked=1`);
  }

  const chip = (on: boolean) => clsx("min-h-11 rounded-full border px-4 text-[13px] font-semibold transition", on ? "border-ink bg-ink text-surface" : "border-line-strong bg-white text-ink-2 hover:border-ink");

  return (
    <form onSubmit={send} className="mx-auto flex w-full max-w-[640px] flex-col gap-6 rounded-2xl border border-line bg-card p-5 shadow-card sm:p-6">
      <div>
        <h2 className="font-display text-[20px] font-bold text-ink">{reschedule ? "Pick new times" : "Book a session"}</h2>
        <p className="mt-1 text-[13px] leading-[1.6] text-ink-muted">{reschedule ? `Moving: ${reschedule.label}. ` : ""}Choose two 1-hour times that suit you, between 10 am and midnight. We confirm one of them by email, or suggest another.</p>
      </div>
      {error && <Flash tone="oxblood">{error}</Flash>}
      {!reschedule && (
        <fieldset>
          <legend className="type-label mb-2 text-ink-faint">Session</legend>
          <div className="flex flex-wrap gap-2">{available.map(([t, label, k]) => <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={chip(type === t)}>{label} · {credits[k]} left</button>)}</div>
        </fieldset>
      )}
      {!reschedule && type === "MOCK_PI" && (
        <fieldset>
          <legend className="type-label mb-2 text-ink-faint">Focus</legend>
          <div className="flex flex-wrap gap-2">{FOCUS.map(([v, label]) => <button key={v} type="button" aria-pressed={focus === v} onClick={() => setFocus(v)} className={chip(focus === v)}>{label}</button>)}</div>
        </fieldset>
      )}
      {times.map((t, i) => (
        <fieldset key={i} className="rounded-xl border border-line bg-surface p-4">
          <legend className="type-label px-1 text-ink-faint">{i === 0 ? "First choice" : "Second choice"}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="date" aria-label={`${i === 0 ? "First" : "Second"} choice date`} required min={range.min} max={range.max} value={t.date} onChange={(e) => setTimes(times.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))} className={input} />
            <select aria-label={`${i === 0 ? "First" : "Second"} choice time`} value={t.hour} onChange={(e) => setTimes(times.map((x, j) => (j === i ? { ...x, hour: e.target.value } : x)))} className={input}>
              {HOURS.map((h) => <option key={h} value={h}>{hourLabel(h)} – {hourLabel((h + 1) % 24)} IST</option>)}
            </select>
          </div>
        </fieldset>
      ))}
      <p className="text-[12px] leading-[1.6] text-ink-faint">Pick times at least {minLeadHours} hours from now. Your credit is held until we answer, and comes back if neither time works.</p>
      <Button type="submit" size="lg" disabled={busy} className="min-h-12 w-full">{busy ? "Sending…" : "Send request"}</Button>
    </form>
  );
}

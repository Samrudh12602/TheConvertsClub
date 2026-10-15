"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, Check, Clock, Mail, MessageSquareText, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { chooseGuidanceSlotsAction, confirmGuidanceTimeAction, suggestGuidanceChangeAction } from "@/app/student/guidance-actions";
import { slotFull, slotLabel, slotsOn } from "@/lib/guidance-slots";
import type { GuidanceCall } from "@/server/guidance-booking";

const dayLabel = (date: string) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${date}T00:00:00Z`));
const fmtAt = (iso: string) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)) + " IST";

interface DayRange { dates: string[]; first: string; last: string }

/** Picks two 2-hour windows: the next three days up front, any later day through the date box. */
function SlotPicker({ range, value, onChange, max }: { range: DayRange; value: string[]; onChange: (v: string[]) => void; max: number }) {
  const [extra, setExtra] = useState("");
  const dates = useMemo(() => (extra && !range.dates.includes(extra) ? [...range.dates, extra] : range.dates), [extra, range.dates]);
  const toggle = (iso: string) => onChange(value.includes(iso) ? value.filter((v) => v !== iso) : value.length >= max ? [...value.slice(1), iso] : [...value, iso]);
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {dates.map((d) => (
          <div key={d} className="rounded-xl border border-line bg-card p-3">
            <p className="mb-2 text-[12.5px] font-bold text-ink">{dayLabel(d)}</p>
            <div className="grid gap-1.5">
              {slotsOn(d).map((s) => {
                const iso = s.toISOString();
                const on = value.includes(iso);
                return (
                  <button key={iso} type="button" aria-pressed={on} onClick={() => toggle(iso)} className={`flex min-h-10 items-center justify-between rounded-lg border px-3 text-[12.5px] font-semibold transition ${on ? "border-oxblood bg-oxblood text-white shadow-glow" : "border-line-strong bg-surface text-ink hover:border-ink"}`}>
                    <span>{slotLabel(s)}</span>{on && <Check className="size-4" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <label className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-muted">Need a later day?
        <input type="date" min={range.first} max={range.last} value={extra} onChange={(e) => setExtra(e.target.value)} className="min-h-9 rounded-lg border border-line-strong bg-card px-2.5 text-[12.5px] text-ink" />
        <span className="text-[11.5px] text-ink-faint">It appears next to the three days above.</span>
      </label>
    </div>
  );
}

export function GuidanceCallPanel({ call, range, zoomFallback }: { call: GuidanceCall; range: DayRange; zoomFallback?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [mode, setMode] = useState<"idle" | "choose" | "suggest">(call.status === "NEEDS_SLOTS" ? "choose" : "idle");
  const zoom = call.zoomUrl ?? zoomFallback ?? null;

  const act = (fn: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>, after?: () => void) =>
    start(async () => { const r = await fn(); if (r.ok) { toast.success(r.message); after?.(); router.refresh(); } else toast.error(r.error); });

  const header = (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <h2 className="font-display text-[18px] font-bold leading-tight text-ink">{call.product}</h2>
      <span className="rounded-full bg-gold-tint px-2.5 py-1 text-[11px] font-semibold text-gold-deep ring-1 ring-gold-line">{call.minutes} minutes · on Zoom</span>
    </div>
  );

  const note2 = (
    <p className="mt-3 flex items-start gap-2 rounded-lg bg-gold-tint px-3 py-2.5 text-[12.5px] leading-[1.55] text-ink-body ring-1 ring-gold-line"><Mail className="mt-0.5 size-4 flex-none text-gold-deep" aria-hidden />You&apos;ll be emailed once we select a time from the two windows you choose. The email has your Zoom link.</p>
  );

  const chooser = (
    <>
      <p className="mb-3 text-[13px] leading-[1.6] text-ink-muted">Pick <b className="text-ink">two</b> 2-hour windows that suit you (10 am to midnight, India time). We choose one and set the exact time inside it.</p>
      <SlotPicker range={range} value={picked} onChange={setPicked} max={2} />
      {note2}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Button disabled={picked.length !== 2 || pending} onClick={() => act(() => chooseGuidanceSlotsAction(call.orderId, picked), () => { setPicked([]); setMode("idle"); })}>
          <CalendarCheck className="size-4" aria-hidden />{picked.length === 2 ? "Send my two windows" : `Pick ${2 - picked.length} more`}
        </Button>
        {call.status === "NEEDS_SLOTS" ? <Link href="/student" className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-white px-4 text-[13px] font-semibold text-ink no-underline hover:border-ink hover:no-underline">Schedule later</Link> : <button type="button" className="text-[12.5px] font-semibold text-ink-muted underline" onClick={() => setMode("idle")}>Cancel</button>}
      </div>
      {call.status === "NEEDS_SLOTS" && <p className="mt-2 text-[11.5px] text-ink-faint">You can come back any time from your dashboard (&ldquo;My guidance call&rdquo;) to choose, for any day you like.</p>}
    </>
  );

  const suggest = (
    <div className="rounded-xl border border-line bg-surface p-3.5">
      <p className="text-[13px] font-semibold text-ink">Suggest a change</p>
      <p className="mb-3 mt-1 text-[12.5px] text-ink-muted">Tell us what would work better. You can also pick one or two windows you prefer.</p>
      <SlotPicker range={range} value={picked} onChange={setPicked} max={2} />
      <label className="mt-3 block text-[12px] font-semibold text-ink-muted">Your message
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} rows={3} placeholder="e.g. I have a class on Saturday evening, can we do Sunday morning?" className="mt-1 block w-full rounded-lg border border-line-strong bg-card px-3 py-2 text-[13px] text-ink" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <Button disabled={pending || (!note.trim() && picked.length === 0)} onClick={() => act(() => suggestGuidanceChangeAction(call.orderId, note, picked), () => { setPicked([]); setNote(""); setMode("idle"); })}>
          <MessageSquareText className="size-4" aria-hidden />Send to the team
        </Button>
        <button type="button" className="text-[12.5px] font-semibold text-ink-muted underline" onClick={() => setMode("idle")}>Cancel</button>
      </div>
    </div>
  );

  const body = (() => {
    if (mode === "choose") return chooser;
    if (mode === "suggest") return suggest;
    switch (call.status) {
      case "SLOTS_SENT":
        return (
          <>
            <p className="text-[13px] leading-[1.6] text-ink-muted">We have your two windows:</p>
            <ul className="mt-2 flex flex-wrap gap-2">{call.proposedSlots.map((s) => <li key={s} className="inline-flex items-center gap-1.5 rounded-lg bg-oxblood-tint px-3 py-2 text-[12.5px] font-semibold text-oxblood ring-1 ring-oxblood-line"><Clock className="size-3.5" aria-hidden />{slotFull(new Date(s))}</li>)}</ul>
            {note2}
            <button type="button" className="mt-3 text-[12.5px] font-semibold text-ink-muted underline" onClick={() => { setPicked([]); setMode("choose"); }}>Change my windows</button>
          </>
        );
      case "TIME_SET":
      case "CONFIRMED":
        return (
          <>
            <div className="rounded-xl bg-night p-4 text-surface">
              <p className="type-eyebrow text-gold">{call.status === "CONFIRMED" ? "Confirmed" : "Time set by the team"}</p>
              <p className="mt-1 font-display text-[19px] font-bold leading-snug">{call.scheduledAt ? fmtAt(call.scheduledAt) : ""}</p>
              {call.adminNote && <p className="mt-1.5 text-[12.5px] text-dark-soft">Note from us: {call.adminNote}</p>}
              {zoom && <a href={zoom} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-3.5 text-[13px] font-bold text-ink no-underline hover:no-underline"><Video className="size-4" aria-hidden />Open the Zoom link</a>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {call.status === "TIME_SET" && <Button disabled={pending} onClick={() => act(() => confirmGuidanceTimeAction(call.orderId))}><Check className="size-4" aria-hidden />This time works, confirm</Button>}
              <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-white px-4 text-[13px] font-semibold text-ink hover:border-ink" onClick={() => { setPicked([]); setMode("suggest"); }}>Suggest a change</button>
            </div>
          </>
        );
      case "CHANGE_ASKED":
        return (
          <>
            <p className="text-[13px] leading-[1.6] text-ink-muted">We have your request and will come back with a new time by email.</p>
            {call.studentNote && <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-[12.5px] text-ink-body ring-1 ring-line">You wrote: {call.studentNote}</p>}
            {call.proposedSlots.length > 0 && <ul className="mt-2 flex flex-wrap gap-2">{call.proposedSlots.map((s) => <li key={s} className="rounded-lg bg-oxblood-tint px-3 py-2 text-[12.5px] font-semibold text-oxblood ring-1 ring-oxblood-line">{slotFull(new Date(s))}</li>)}</ul>}
          </>
        );
      default:
        return null;
    }
  })();

  return <section className="rounded-2xl border border-line bg-card p-5 shadow-card" aria-label={call.product}>{header}{body}</section>;
}

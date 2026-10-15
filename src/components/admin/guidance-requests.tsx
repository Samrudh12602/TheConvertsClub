"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Check, PhoneCall, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { markGuidanceCalledAction, setGuidanceTimeAction } from "@/app/admin/actions";
import { slotFull } from "@/lib/guidance-slots";
import type { GuidanceSchedule } from "@/server/admin-metrics";

export interface RequestRow { key: string; userId: string; kind: string; name: string; email: string; phone: string; product: string; when: string; schedule: GuidanceSchedule }

const STATUS: Record<GuidanceSchedule["status"], { label: string; cls: string }> = {
  NEEDS_SLOTS: { label: "Waiting for them to choose times", cls: "bg-white text-ink-muted ring-line" },
  SLOTS_SENT: { label: "Chose two windows: set the time", cls: "bg-oxblood-tint text-oxblood ring-oxblood-line" },
  TIME_SET: { label: "Time sent: waiting for them to confirm", cls: "bg-amber-tint text-amber ring-amber-line" },
  CONFIRMED: { label: "Confirmed", cls: "bg-teal-tint text-teal ring-teal-line" },
  CHANGE_ASKED: { label: "Asked for a change", cls: "bg-oxblood-tint text-oxblood ring-oxblood-line" },
  DONE: { label: "Done", cls: "bg-white text-ink-muted ring-line" },
  CANCELLED: { label: "Cancelled", cls: "bg-white text-ink-muted ring-line" },
};

const fmtAt = (iso: string) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)) + " IST";
/** "2026-10-16T04:30:00Z" -> "2026-10-16T10:00" (the IST wall clock, for a datetime-local input). */
const toLocalInput = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 16);

/** Paid one-to-one calls: see the times they chose, set the exact time (they are emailed the Zoom link), then mark the call as made. */
export function GuidanceRequests({ rows }: { rows: RequestRow[] }) {
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [at, setAt] = useState("");
  const [note, setNote] = useState("");
  const router = useRouter();
  const toast = useToast();
  if (rows.length === 0) return null;

  const run = (key: string, fn: () => Promise<{ ok: true; message?: string } | { ok: false; error: string }>) => {
    setBusy(key);
    start(async () => { const res = await fn(); if (res.ok) { toast.success(res.message ?? "Done."); setOpen(null); router.refresh(); } else toast.error(res.error); setBusy(null); });
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-gold-line bg-gradient-to-br from-gold-tint via-white to-oxblood-tint shadow-card" aria-label="Calls to make">
      <header className="flex items-center gap-3 border-b border-gold-line/70 px-4 py-3">
        <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-gold text-white shadow-glow"><PhoneCall className="size-[18px]" aria-hidden /></span>
        <div><h2 className="font-display text-[16px] font-bold leading-tight text-ink">{rows.length} call{rows.length === 1 ? "" : "s"} to make</h2><p className="text-[11.5px] text-ink-muted">Paid for. Set a time for each; they get the Zoom link by email.</p></div>
      </header>
      <ul>
        {rows.map((r) => {
          const st = STATUS[r.schedule.status];
          const isOpen = open === r.key;
          return (
            <li key={r.key} className="border-b border-gold-line/50 px-4 py-3 last:border-b-0">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13.5px] font-semibold text-ink">{r.name} <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-gold-deep ring-1 ring-gold-line">{r.product}</span></p>
                  <p className="mt-0.5 text-[12px] text-ink-muted"><a href={`mailto:${r.email}`} className="text-ink-muted">{r.email}</a> · paid {r.when}</p>
                </div>
                <a href={`tel:+91${r.phone}`} className="tnum inline-flex min-h-10 items-center gap-2 rounded-xl bg-ink px-3.5 text-[13.5px] font-bold text-white no-underline hover:bg-ink-body hover:text-white hover:no-underline"><PhoneCall className="size-4" aria-hidden />+91 {r.phone}</a>
                <Button size="sm" variant="secondary" disabled={pending && busy === r.key} onClick={() => run(r.key, () => markGuidanceCalledAction(r.userId, r.kind, r.key))}>
                  <Check className="size-4" aria-hidden /> Mark called
                </Button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${st.cls}`}>{st.label}</span>
                {r.schedule.scheduledAt && <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink"><Video className="size-4 text-gold-deep" aria-hidden />{fmtAt(r.schedule.scheduledAt)}</span>}
                {r.schedule.slots.length > 0 && r.schedule.status !== "TIME_SET" && r.schedule.status !== "CONFIRMED" && (
                  <span className="text-[12px] text-ink-muted">Their windows: {r.schedule.slots.map((s) => slotFull(new Date(s))).join("  ·  ")}</span>
                )}
                <button type="button" className="ml-auto inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-2.5 text-[11.5px] font-semibold text-ink hover:border-ink" onClick={() => {
                  setOpen(isOpen ? null : r.key);
                  setNote("");
                  setAt(toLocalInput(r.schedule.scheduledAt ?? r.schedule.slots[0] ?? new Date(Math.ceil((Date.now() + 86_400_000) / 3_600_000) * 3_600_000).toISOString()));
                }}>
                  <CalendarClock className="size-3.5" aria-hidden />{r.schedule.scheduledAt ? "Change time" : "Set time"}
                </button>
              </div>

              {r.schedule.status === "CHANGE_ASKED" && r.schedule.studentNote && (
                <p className="mt-2 rounded-lg bg-white px-3 py-2 text-[12.5px] leading-[1.55] text-ink-body ring-1 ring-oxblood-line">Their note: {r.schedule.studentNote}</p>
              )}

              {isOpen && (
                <div className="mt-3 rounded-xl border border-gold-line bg-white p-3.5">
                  {r.schedule.slots.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {r.schedule.slots.map((s) => <button key={s} type="button" onClick={() => setAt(toLocalInput(s))} className="rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-[11.5px] font-semibold text-ink hover:border-ink">{slotFull(new Date(s))}</button>)}
                    </div>
                  )}
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="text-[11.5px] font-semibold text-ink-muted">Exact start (IST)
                      <input type="datetime-local" step={300} value={at} onChange={(e) => setAt(e.target.value)} className="mt-1 block min-h-10 rounded-lg border border-line-strong bg-card px-2.5 text-[13px] text-ink" />
                    </label>
                    <label className="min-w-[200px] flex-1 text-[11.5px] font-semibold text-ink-muted">Note for them (optional)
                      <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="e.g. Keep your SNAP score card handy" className="mt-1 block min-h-10 w-full rounded-lg border border-line-strong bg-card px-2.5 text-[13px] text-ink" />
                    </label>
                    <Button size="sm" disabled={!at || (pending && busy === r.key)} onClick={() => run(r.key, () => setGuidanceTimeAction(r.key, new Date(`${at}:00+05:30`).toISOString(), note))}>
                      <Video className="size-4" aria-hidden /> Set time and email the link
                    </Button>
                  </div>
                  <p className="mt-2 text-[11.5px] text-ink-faint">They are emailed the date, time and Zoom link, and can confirm or ask for a change.</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

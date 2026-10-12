"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { adjustCreditAction, resetMockAttemptAction } from "@/app/admin/actions";

export interface CreditTile { kind: string; label: string; granted: number; available: number; reserved: number; used: number; tone: "oxblood" | "gold" | "teal" | "indigo" | "plum" }

const REASONS = ["Goodwill", "Technical problem", "Payment issue", "Retake allowed", "Bought offline", "Correction"];
const TONE: Record<CreditTile["tone"], string> = { oxblood: "from-oxblood-tint", gold: "from-gold-tint", teal: "from-teal-tint", indigo: "from-indigo-tint", plum: "from-plum-tint" };
const BAR: Record<CreditTile["tone"], string> = { oxblood: "bg-oxblood", gold: "bg-gold", teal: "bg-teal", indigo: "bg-indigo", plum: "bg-plum" };

/** Balances per credit, and one place to give or take credits with a reason. Every change is written to the ledger and the audit log. */
export function CreditManager({ userId, tiles, kinds }: { userId: string; tiles: CreditTile[]; kinds: { kind: string; label: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [kind, setKind] = useState(kinds[0]?.kind ?? "SNAP_MOCK");
  const [delta, setDelta] = useState(1);
  const [reason, setReason] = useState("");
  const submit = () => start(async () => {
    const r = await adjustCreditAction({ userId, kind, delta, reason: reason.trim() });
    if (r.ok) { toast.success(r.message ?? "Done."); setReason(""); router.refresh(); } else toast.error(r.error);
  });
  const sign = delta > 0 ? "+" : "";
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => {
          const total = Math.max(1, t.granted);
          return (
            <div key={t.kind} className={clsx("rounded-2xl border border-line bg-gradient-to-br to-white p-4 shadow-card", TONE[t.tone])}>
              <p className="text-[12px] font-semibold text-ink-2">{t.label}</p>
              <p className="tnum mt-1 font-display text-[34px] font-bold leading-none text-ink">{t.available}<span className="ml-1.5 text-[13px] font-semibold text-ink-faint">left</span></p>
              <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/80 ring-1 ring-line-soft" role="img" aria-label={`${t.used} used, ${t.reserved} held, ${t.available} left`}>
                <span className={BAR[t.tone]} style={{ width: `${(t.used / total) * 100}%`, opacity: 0.45 }} /><span className={BAR[t.tone]} style={{ width: `${(t.reserved / total) * 100}%`, opacity: 0.75 }} /><span className={BAR[t.tone]} style={{ width: `${(t.available / total) * 100}%` }} />
              </div>
              <p className="tnum mt-2 text-[11.5px] text-ink-muted">{t.granted} given · {t.used} used{t.reserved ? ` · ${t.reserved} held` : ""}</p>
            </div>
          );
        })}
      </div>

      <form className="rounded-2xl border border-line bg-card p-4 shadow-card" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <p className="font-display text-[15px] font-bold text-ink">Give or take credits</p>
        <p className="mt-0.5 text-[12px] text-ink-muted">Use a minus to take a credit away. The reason is saved with the change.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="cm-kind" className="type-label mb-1.5 block text-ink-faint">Credit</label>
            <select id="cm-kind" value={kind} onChange={(e) => setKind(e.target.value)} className="min-h-11 rounded-lg border border-line-strong bg-white px-2.5 text-[13px]">{kinds.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}</select>
          </div>
          <div>
            <span className="type-label mb-1.5 block text-ink-faint">How many</span>
            <div className="flex items-center overflow-hidden rounded-lg border border-line-strong bg-white">
              <button type="button" aria-label="One fewer" onClick={() => setDelta((d) => Math.max(-50, d - 1))} className="flex size-11 items-center justify-center text-ink-2 hover:bg-line-soft"><Minus className="size-4" aria-hidden /></button>
              <span className="tnum w-12 text-center text-[15px] font-bold text-ink" aria-live="polite">{sign}{delta}</span>
              <button type="button" aria-label="One more" onClick={() => setDelta((d) => Math.min(50, d + 1))} className="flex size-11 items-center justify-center text-ink-2 hover:bg-line-soft"><Plus className="size-4" aria-hidden /></button>
            </div>
          </div>
          <div className="min-w-[220px] flex-1">
            <label htmlFor="cm-reason" className="type-label mb-1.5 block text-ink-faint">Reason</label>
            <input id="cm-reason" required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why are you doing this?" className="min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-[13px]" />
          </div>
          <Button type="submit" disabled={pending || delta === 0}>{pending ? "Saving…" : delta > 0 ? `Give ${delta}` : `Take ${-delta}`}</Button>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">{REASONS.map((r) => <button key={r} type="button" onClick={() => setReason(r)} className="rounded-full border border-line-strong bg-white px-2.5 py-1.5 text-[11.5px] font-medium leading-none text-ink-2 hover:border-ink">{r}</button>)}</div>
      </form>
    </div>
  );
}

/** Lets the student take a mock again: the attempt is archived (never lost) and, if you tick the box, the credit it used is given back. */
export function ResetAttemptButton({ attemptId, title, finished }: { attemptId: string; title: string; finished: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [restore, setRestore] = useState(true);
  const [reason, setReason] = useState("");
  const [pending, start] = useTransition();
  const go = () => start(async () => {
    const r = await resetMockAttemptAction({ attemptId, restoreCredit: restore, reason: reason.trim() });
    if (r.ok) { toast.success(r.message ?? "Done."); setOpen(false); setReason(""); router.refresh(); } else toast.error(r.error);
  });
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}><RotateCcw className="size-3.5" aria-hidden /> {finished ? "Allow retake" : "Reset"}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`Let them retake ${title}?`}>
        <p className="mt-2 text-[13px] leading-[1.6] text-ink-muted">{finished ? "Their finished attempt is saved to an archive and removed from their list, so they can sit this mock again." : "Their running attempt is saved to an archive and removed, so they can start this mock again."} Nothing is deleted for good.</p>
        <label className="mt-4 flex items-start gap-2.5 rounded-xl bg-surface p-3 text-[13px] text-ink-2"><input type="checkbox" checked={restore} onChange={(e) => setRestore(e.target.checked)} className="mt-0.5 size-4" /><span><b>Give the mock credit back.</b><span className="mt-0.5 block text-[12px] text-ink-muted">Untick this only if they still have a spare credit to use on the retake.</span></span></label>
        <label htmlFor="rs-reason" className="type-label mb-1.5 mt-4 block text-ink-faint">Reason (kept in the record)</label>
        <input id="rs-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Internet dropped halfway" className="min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-[13px]" />
        <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button><Button onClick={go} disabled={pending || reason.trim().length < 3}>{pending ? "Working…" : "Allow retake"}</Button></div>
      </Dialog>
    </>
  );
}

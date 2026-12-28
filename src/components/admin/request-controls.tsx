"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { approveRequestAction, declineRequestAction } from "@/app/admin/actions";

/** One waiting request: pick who takes it and confirm one of the student's two times, or answer with another time. */
export function RequestControls({ sessionId, times, mentors }: { sessionId: string; times: { choice: number; label: string; past: boolean }[]; mentors: { id: string; label: string }[] }) {
  const router = useRouter();
  const [mentor, setMentor] = useState(mentors[0]?.id ?? "");
  const [declining, setDeclining] = useState(false);
  const [message, setMessage] = useState("Sorry, I can't make either of those times. Could you do ");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => start(async () => { setErr(null); const r = await fn(); if (!r.ok) setErr(r.error ?? "Something went wrong."); else router.refresh(); });
  return (
    <div className="flex flex-col gap-2.5">
      <label className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-ink-2">Taken by
        <select value={mentor} onChange={(e) => setMentor(e.target.value)} className="min-h-9 rounded-lg border border-line-strong bg-white px-2 text-xs">{mentors.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {times.map((t) => <Button key={t.choice} size="sm" disabled={pending || !mentor || t.past} onClick={() => run(() => approveRequestAction(sessionId, t.choice, mentor))}>{t.past ? "Passed: " : "Confirm "}{t.label}</Button>)}
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => setDeclining(!declining)}>Suggest another time</Button>
      </div>
      {declining && (
        <div className="flex flex-col gap-2">
          <textarea aria-label="Message to the student" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border border-line-strong bg-white p-2.5 text-[13px]" />
          <div className="flex flex-wrap items-center gap-2"><Button size="sm" disabled={pending} onClick={() => run(() => declineRequestAction(sessionId, message))}>Send and return their credit</Button><span className="text-[11.5px] text-ink-faint">They get this by email and pick again.</span></div>
        </div>
      )}
      {err && <p role="alert" className="text-xs text-oxblood">{err}</p>}
    </div>
  );
}

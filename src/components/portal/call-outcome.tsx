"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { adminCallDoneAction, adminCallNotDoneAction } from "@/app/admin/actions";
import { callDoneAction, callNotDoneAction } from "@/app/mentor/actions";

/** Done / Not done, for strategy and guidance calls (no scorecard). */
export function CallOutcome({ sessionId, as, started, needsRecording = false, small = false }: { sessionId: string; as: "mentor" | "admin"; started: boolean; needsRecording?: boolean; small?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [ask, setAsk] = useState<"done" | "not" | null>(null);
  const [link, setLink] = useState("");
  const [pending, start] = useTransition();
  const run = () => start(async () => {
    const done = ask === "done";
    const r = as === "admin"
      ? await (done ? adminCallDoneAction(sessionId) : adminCallNotDoneAction(sessionId))
      : await (done ? callDoneAction(sessionId, link.trim() || undefined) : callNotDoneAction(sessionId));
    if (!r.ok) { toast.error(r.error); return; }
    setAsk(null);
    toast.success(done ? "Marked as done." : "Marked as not done. Their credit is back.");
    router.refresh();
  });
  return (
    <div className="flex flex-wrap gap-2">
      <Button size={small ? "sm" : undefined} disabled={pending} onClick={() => setAsk("done")}>Done</Button>
      {started && <Button size={small ? "sm" : undefined} variant="secondary" disabled={pending} onClick={() => setAsk("not")}>Not done</Button>}
      <ConfirmDialog
        open={ask !== null} onClose={() => setAsk(null)} onConfirm={run} busy={pending}
        title={ask === "not" ? "The call didn't happen?" : "Mark this call as done?"}
        confirmLabel={ask === "not" ? "Not done" : "Done"}
        body={ask === "not" ? "The session closes and their credit goes back, so they can book again." : (
          <>
            <p>Their credit is used and the session closes. There is no feedback form for this call.</p>
            {needsRecording && (
              <label className="mt-3 block text-[12.5px] font-semibold text-ink">Recording link
                <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-[13px] font-normal text-ink" />
              </label>
            )}
          </>
        )}
      />
    </div>
  );
}

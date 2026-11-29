import { NextResponse, type NextRequest } from "next/server";
import { cronGuard } from "@/server/cron-auth";
import { freeMockFollowUps, trialFollowUps, xatCrossSell } from "@/server/automations";
import { followUpsEnabled } from "@/server/follow-up-switch";
import { runNudges } from "@/server/nudges";

export const runtime = "nodejs";
/** Daily: reminders to mentors with no hours, and to students with unused credits or an unfinished profile. */
export async function GET(req: NextRequest) {
  const denied = cronGuard(req);
  if (denied) return denied;
  const nudges = await runNudges();
  // The follow-up and sales emails can be switched off in Admin > Follow-ups. The mentor and profile nudges above are not part of that.
  if (!(await followUpsEnabled())) return NextResponse.json({ ok: true, ...nudges, followUps: "paused" });
  const trial = await trialFollowUps().catch((e) => { console.error("trial follow-up failed", e); return { error: true }; });
  const freeMock = await freeMockFollowUps().catch((e) => { console.error("free mock follow-up failed", e); return { error: true }; });
  const crossSell = await xatCrossSell().catch((e) => { console.error("xat cross-sell failed", e); return { error: true }; });
  return NextResponse.json({ ok: true, ...nudges, trial, freeMock, crossSell });
}

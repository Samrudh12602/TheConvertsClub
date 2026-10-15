import type { Metadata } from "next";
import Link from "next/link";
import { PhoneCall } from "lucide-react";
import { PortalPage } from "@/components/portal/portal-page";
import { GuidanceCallPanel } from "@/components/student/guidance-scheduler";
import { defaultDates, firstBookableDate, lastBookableDate } from "@/lib/guidance-slots";
import { getSettings } from "@/lib/settings-db";
import { listGuidanceCalls } from "@/server/guidance-booking";
import { requireStudent } from "@/server/session";

export const metadata: Metadata = { title: "My guidance call" };
export const dynamic = "force-dynamic";

export default async function GuidancePage() {
  const user = await requireStudent();
  const now = new Date();
  const [calls, settings] = await Promise.all([listGuidanceCalls(user.id), getSettings()]);
  const range = { dates: defaultDates(now), first: firstBookableDate(now), last: lastBookableDate(now) };
  const open = calls.filter((c) => c.status !== "DONE" && c.status !== "CANCELLED");
  const finished = calls.filter((c) => c.status === "DONE" || c.status === "CANCELLED");

  return (
    <PortalPage width="max-w-[980px]">
      {calls.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-gold-tint text-gold-deep"><PhoneCall className="size-6" aria-hidden /></span>
          <h2 className="mt-3 font-display text-[18px] font-bold text-ink">No guidance call yet</h2>
          <p className="mx-auto mt-1.5 max-w-[460px] text-[13px] leading-[1.6] text-ink-muted">A 30-minute guidance call or a 45-minute strategy call is a one-to-one conversation on Zoom. Buy one and you pick the time here.</p>
          <Link href="/guidance" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 text-[13px] font-semibold text-white no-underline hover:no-underline">See the calls</Link>
        </section>
      ) : (
        <>
          {open.map((c) => <GuidanceCallPanel key={c.orderId} call={c} range={range} zoomFallback={settings.guidanceZoomUrl} />)}
          {finished.length > 0 && (
            <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <h2 className="type-label text-ink-faint">Completed</h2>
              <ul className="mt-2 text-[13px] text-ink-body">{finished.map((c) => <li key={c.orderId} className="border-b border-line-soft py-2 last:border-b-0">{c.product}{c.scheduledAt ? ` · ${new Date(c.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}` : ""}</li>)}</ul>
            </section>
          )}
        </>
      )}
    </PortalPage>
  );
}

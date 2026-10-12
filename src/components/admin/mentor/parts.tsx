import Link from "next/link";
import clsx from "clsx";
import { Mail, MessageSquare } from "lucide-react";
import { Avatar, StatusPill } from "@/components/portal/ui";

export const MENTOR_TABS = [
  { key: "overview", label: "Overview" },
  { key: "sessions", label: "Sessions & feedback" },
  { key: "schedule", label: "Schedule" },
  { key: "earnings", label: "Earnings" },
  { key: "referrals", label: "Referrals" },
  { key: "profile", label: "Profile & settings" },
] as const;
export type MentorTabKey = (typeof MENTOR_TABS)[number]["key"];

export function MentorTabNav({ id, current }: { id: string; current: MentorTabKey }) {
  return (
    <nav aria-label="Mentor sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
      {MENTOR_TABS.map((t) => (
        <Link key={t.key} href={`/admin/mentors/${id}?tab=${t.key}`} prefetch={false} aria-current={current === t.key ? "page" : undefined} className={clsx("whitespace-nowrap rounded-full px-4 py-2.5 text-[12.5px] font-semibold leading-none no-underline transition-colors hover:no-underline", current === t.key ? "bg-ink text-white shadow-xs" : "border border-line bg-card text-ink-muted hover:border-ink hover:text-ink")}>{t.label}</Link>
      ))}
    </nav>
  );
}

export function MentorHero({ m }: { m: { id: string; userId: string; name: string; email: string; college: string | null; batchYear: number | null; tier: string; status: string; isDemo: boolean; photoSrc: string | null; publicVisible: boolean } }) {
  const compose = `/admin/mailbox?tab=mail&compose=1&from=support&to=${encodeURIComponent(m.email)}`;
  return (
    <section className="relative overflow-hidden rounded-3xl bg-night p-5 text-surface shadow-lift ring-1 ring-white/5 sm:p-6" aria-label="Mentor">
      <span aria-hidden className="pointer-events-none absolute -right-14 -top-16 size-60 rounded-full bg-indigo/50 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 size-56 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4">
          {m.photoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- private/dynamic source, not an optimizable static asset
            <img src={m.photoSrc} alt="" className="size-[72px] flex-none rounded-2xl object-cover ring-2 ring-white/20" />
          ) : (
            <Avatar name={m.name} size={72} className="!rounded-2xl ring-2 ring-white/20" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[26px] font-bold leading-[1.15]">{m.name}</h1>
              <span className={clsx("rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-white", m.tier === "SENIOR" ? "bg-gradient-to-r from-gold to-[#d4a04a]" : "bg-white/15")}>{m.tier}</span>
              <StatusPill tone={m.status === "ACTIVE" ? "green" : m.status === "PAUSED" ? "amber" : "stone"}>{m.status === "ACTIVE" ? "Active" : m.status === "PAUSED" ? "Paused" : "Left"}</StatusPill>
              {m.isDemo && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-dark-soft">demo</span>}
            </div>
            <p className="mt-1 text-[12.5px] text-dark-soft">{m.college ?? "—"}{m.batchYear ? `, ${m.batchYear}` : ""}</p>
            <p className="mt-0.5 break-all text-[12px] text-dark-muted">{m.email}</p>
            <p className="mt-1.5 text-[11.5px] text-dark-muted">{m.publicVisible ? "Shown on the public mentors page" : "Not shown on the public site"}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Link href={`/admin/messages?u=${m.userId}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline hover:bg-white/[0.14] hover:no-underline"><MessageSquare className="size-4 text-gold" aria-hidden />Chat</Link>
          <Link href={compose} prefetch={false} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline hover:bg-white/[0.14] hover:no-underline"><Mail className="size-4 text-gold" aria-hidden />Email</Link>
        </div>
      </div>
    </section>
  );
}

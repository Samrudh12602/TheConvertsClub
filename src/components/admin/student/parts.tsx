import Link from "next/link";
import clsx from "clsx";
import { Mail, MessageSquare, Phone, TriangleAlert } from "lucide-react";
import { RadarChart } from "@/components/ui/charts";
import { smoothPath } from "@/lib/metrics";
import { Avatar, StatusPill } from "@/components/portal/ui";
import { StudentStatusToggle } from "@/components/admin/student-controls";
import type { FeedbackCard } from "@/server/student-detail";

export const TABS = [
  { key: "overview", label: "Overview" },
  { key: "timeline", label: "Timeline" },
  { key: "chat", label: "Chat" },
  { key: "mocks", label: "Mocks" },
  { key: "credits", label: "Credits" },
  { key: "feedback", label: "Sessions & feedback" },
  { key: "profile", label: "Profile & documents" },
  { key: "payments", label: "Payments" },
] as const;
export type TabKey = (typeof TABS)[number]["key"];

export function TabNav({ id, current }: { id: string; current: TabKey }) {
  return (
    <nav aria-label="Student sections" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
      {TABS.map((t) => (
        <Link key={t.key} href={`/admin/students/${id}?tab=${t.key}`} prefetch={false} aria-current={current === t.key ? "page" : undefined} className={clsx("whitespace-nowrap rounded-full px-4 py-2.5 text-[12.5px] font-semibold leading-none no-underline transition-colors hover:no-underline", current === t.key ? "bg-ink text-white shadow-xs" : "border border-line bg-card text-ink-muted hover:border-ink hover:text-ink")}>{t.label}</Link>
      ))}
    </nav>
  );
}

export function StudentHero({ student, plans, completeness, joined }: { student: { id: string; name: string; email: string; phone: string | null; status: "ACTIVE" | "SUSPENDED"; isDemo: boolean }; plans: string[]; completeness: number; joined: string }) {
  const compose = `/admin/mailbox?tab=mail&compose=1&from=support&to=${encodeURIComponent(student.email)}`;
  return (
    <section className="relative overflow-hidden rounded-3xl bg-night p-5 text-surface shadow-lift ring-1 ring-white/5 sm:p-6" aria-label="Student">
      <span aria-hidden className="pointer-events-none absolute -right-14 -top-16 size-60 rounded-full bg-oxblood/45 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-20 left-1/3 size-56 rounded-full bg-gold/15 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar name={student.name} size={64} className="ring-2 ring-white/20" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[26px] font-bold leading-[1.15]">{student.name}</h1>
              <StatusPill tone={student.status === "ACTIVE" ? "green" : "oxblood"}>{student.status === "ACTIVE" ? "Active" : "Suspended"}</StatusPill>
              {student.isDemo && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-dark-soft">demo</span>}
            </div>
            <p className="mt-1 break-all text-[12.5px] text-dark-soft">{student.email}{student.phone ? ` · +91 ${student.phone}` : ""}</p>
            <p className="mt-0.5 text-[11.5px] text-dark-muted">Joined {joined}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">{plans.length ? plans.map((p) => <span key={p} className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-gold ring-1 ring-white/10">{p}</span>) : <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11.5px] text-dark-muted ring-1 ring-white/10">Nothing bought yet</span>}</div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="flex flex-wrap justify-end gap-2">
            <Link href={`/admin/messages?u=${student.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline hover:bg-white/[0.14] hover:no-underline"><MessageSquare className="size-4 text-gold" aria-hidden />Chat</Link>
            <Link href={compose} prefetch={false} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline hover:bg-white/[0.14] hover:no-underline"><Mail className="size-4 text-gold" aria-hidden />Email</Link>
            {student.phone && <a href={`tel:+91${student.phone}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 text-[12.5px] font-semibold text-surface no-underline hover:bg-white/[0.14] hover:no-underline"><Phone className="size-4 text-gold" aria-hidden />Call</a>}
            <StudentStatusToggle userId={student.id} status={student.status} />
          </div>
          <div className="w-[190px]"><div className="flex justify-between text-[11px] text-dark-soft"><span>Profile complete</span><b className="text-surface">{completeness}%</b></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-gradient-to-r from-gold to-[#f0c36b]" style={{ width: `${completeness}%` }} /></div></div>
        </div>
      </div>
    </section>
  );
}

/** Mock results over time: the score out of the total on each point, the percentage under it, and a line at 50%. */
export function PctTrend({ points }: { points: { label: string; pct: number; score: number; max: number }[] }) {
  const w = 640, h = 210, padX = 34, padT = 34, padB = 34;
  const x = (i: number) => padX + (points.length === 1 ? (w - 2 * padX) / 2 : (i / (points.length - 1)) * (w - 2 * padX));
  const y = (v: number) => padT + (1 - v / 100) * (h - padT - padB);
  if (points.length === 0) return <p className="py-8 text-center text-[12.5px] text-ink-faint">The trend line appears after the first finished mock.</p>;
  const pts = points.map((p, i) => [x(i), y(p.pct)] as const);
  const line = smoothPath(pts);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={`Mock scores: ${points.map((p) => `${p.label} ${p.score} out of ${p.max}, ${p.pct} percent`).join(", ")}`}>
      <defs><linearGradient id="pct-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--color-oxblood)" stopOpacity="0.28" /><stop offset="100%" stopColor="var(--color-oxblood)" stopOpacity="0" /></linearGradient></defs>
      {[0, 25, 50, 75, 100].map((g) => <g key={g}><line x1={padX} x2={w - padX} y1={y(g)} y2={y(g)} stroke={g === 50 ? "var(--color-teal)" : "var(--color-line-soft)"} strokeDasharray={g === 50 ? "5 5" : "3 5"} /><text x={4} y={y(g)} fontSize="9.5" dominantBaseline="middle" fill="var(--color-ink-faint)">{g}%</text></g>)}
      {points.length > 1 && <path d={`${line} L${pts[pts.length - 1][0]},${h - padB} L${pts[0][0]},${h - padB} Z`} fill="url(#pct-fill)" />}
      <path d={line} fill="none" stroke="var(--color-oxblood)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.pct)} r="5" fill="var(--color-card)" stroke="var(--color-oxblood)" strokeWidth="2.6" />
          <text x={x(i)} y={y(p.pct) - 22} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--color-ink)">{p.score} / {p.max}</text>
          <text x={x(i)} y={y(p.pct) - 10} textAnchor="middle" fontSize="10" fill="var(--color-ink-muted)">{p.pct}%</text>
          <text x={x(i)} y={h - 10} textAnchor="middle" fontSize="9.5" fill="var(--color-ink-faint)">{p.label.length > 14 ? `${p.label.slice(0, 13)}…` : p.label}</text>
        </g>
      ))}
    </svg>
  );
}

const REC_TONE: Record<string, "green" | "amber" | "oxblood" | "stone"> = { READY: "green", NEARLY_THERE: "amber", NEEDS_MORE_MOCKS: "amber", REWORK_BASICS: "oxblood" };

/** One mentor's written feedback on a session or review: rubric scores, strengths, weaknesses and what to prepare. The private note is for admins only. */
export function FeedbackCards({ items, empty }: { items: FeedbackCard[]; empty: string }) {
  if (items.length === 0) return <p className="rounded-2xl border border-dashed border-line-strong bg-surface px-5 py-8 text-center text-[13px] text-ink-faint">{empty}</p>;
  return (
    <ul className="flex flex-col gap-4">
      {items.map((f) => (
        <li key={f.id} className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft bg-surface/60 px-4 py-3">
            <div><p className="text-[13.5px] font-bold text-ink">{f.kind}</p><p className="text-[11.5px] text-ink-faint">{f.byLabel} · {new Date(f.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</p></div>
            <div className="flex items-center gap-2"><span className="tnum rounded-full bg-oxblood-tint px-3 py-1.5 text-[13px] font-bold text-oxblood">{f.overall.toFixed(1)} / 10</span><StatusPill tone={REC_TONE[f.recommendation] ?? "stone"}>{f.recommendation.replace(/_/g, " ").toLowerCase()}</StatusPill></div>
          </div>
          <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,260px)_1fr]">
            <div>{f.scores.length >= 3 ? <RadarChart labels={f.scores.map((s) => s.name)} values={f.scores.map((s) => s.value)} size={250} /> : <ul className="flex flex-col gap-1.5 text-[12.5px]">{f.scores.map((s) => <li key={s.name} className="flex justify-between"><span className="text-ink-2">{s.name}</span><b className="tnum">{s.value}</b></li>)}</ul>}</div>
            <div className="grid gap-3 text-[13px] leading-[1.6]">
              <Block title="Strengths" tone="teal" text={f.strengths} />
              <Block title="To work on" tone="gold" text={f.weaknesses} />
              {f.answerFraming && <Block title="How to frame answers" tone="indigo" text={f.answerFraming} />}
              {f.questionsToPrepare && <Block title="Questions to prepare" tone="plum" text={f.questionsToPrepare} />}
              {f.redFlags && <Block title="Red flags" tone="oxblood" text={f.redFlags} />}
              {f.privateNote && <div className="rounded-xl border border-dashed border-oxblood-line bg-oxblood-tint/50 p-3"><p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-oxblood"><TriangleAlert className="size-3.5" aria-hidden />Private note, admins only</p><p className="mt-1 whitespace-pre-wrap text-ink-2">{f.privateNote}</p></div>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

const BLOCK: Record<string, string> = { teal: "bg-teal-tint text-teal", gold: "bg-gold-tint text-gold-deep", indigo: "bg-indigo-tint text-indigo", plum: "bg-plum-tint text-plum", oxblood: "bg-oxblood-tint text-oxblood" };
function Block({ title, tone, text }: { title: string; tone: keyof typeof BLOCK; text: string }) {
  return <div><p className={clsx("inline-block rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide", BLOCK[tone])}>{title}</p><p className="mt-1 whitespace-pre-wrap text-ink-2">{text}</p></div>;
}

import Link from "next/link";
import { ArrowLeft, ExternalLink, Mail, Phone, Search } from "lucide-react";
import clsx from "clsx";
import { ChatPanel } from "@/components/admin/chat-panel";
import { PortalPage } from "@/components/portal/portal-page";
import { Avatar, Empty, StatusPill } from "@/components/portal/ui";
import { db } from "@/lib/db";
import { fmtDate, relative } from "@/lib/format";
import { getInbox, getThread } from "@/server/messages";
import { requireAdmin } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Chats" };

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ u?: string; q?: string; f?: string }> }) {
  const [admin, { u, q, f }] = await Promise.all([requireAdmin(), searchParams]);
  const inboxAll = await getInbox(admin.isDemo);
  const waiting = inboxAll.filter((c) => c.awaitingReply).length;
  const needle = q?.trim().toLowerCase();
  const inbox = inboxAll.filter((c) => (f !== "waiting" || c.awaitingReply) && (!needle || c.name.toLowerCase().includes(needle) || c.email.toLowerCase().includes(needle)));

  const target = u ? await db.user.findFirst({ where: { id: u, role: { not: "ADMIN" }, deletedAt: null }, select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true, emailVerified: true, status: true } }) : null;
  const [thread, finished, bought] = target
    ? await Promise.all([getThread(target.id), db.mockAttempt.count({ where: { userId: target.id, status: "SUBMITTED" } }), db.order.count({ where: { userId: target.id, status: { in: ["PAID", "PARTIALLY_REFUNDED"] } } })])
    : [[], 0, 0];
  const nm = (n?: string | null, email?: string) => n?.replace(/\s*\(demo.*?\)/i, "") || (email ? email.split("@")[0] : "Unnamed");
  const profileHref = target ? (target.role === "STUDENT" ? `/admin/students/${target.id}` : `/admin/mentors/${target.id}`) : "#";
  const listHref = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, f, ...patch })) if (v) p.set(k, v);
    const s = p.toString();
    return `/admin/messages${s ? `?${s}` : ""}`;
  };

  return (
    <PortalPage width="max-w-[1180px]">
      <div className="grid gap-4 md:h-[calc(100vh-190px)] md:min-h-[520px] md:grid-cols-[340px_1fr]">
        <section className={clsx("flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card", target && "hidden md:flex")} aria-label="Conversations">
          <header className="border-b border-line bg-gradient-to-b from-card to-surface p-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-ink">Conversations</h2>
              <span className="text-[11.5px] text-ink-faint">{inboxAll.length} total</span>
            </div>
            <form action="/admin/messages" className="relative mt-2.5">
              {f && <input type="hidden" name="f" value={f} />}
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
              <input name="q" defaultValue={q} placeholder="Search name or email" className="min-h-10 w-full rounded-xl border border-line-strong bg-white pl-9 pr-3 text-[13px] text-ink" />
            </form>
            <nav className="mt-2.5 flex gap-1.5" aria-label="Filter conversations">
              <Link href={listHref({ f: undefined })} className={clsx("rounded-full px-3 py-1.5 text-[11.5px] font-semibold no-underline hover:no-underline", f !== "waiting" ? "bg-ink text-white" : "border border-line bg-card text-ink-muted")}>All</Link>
              <Link href={listHref({ f: "waiting" })} className={clsx("rounded-full px-3 py-1.5 text-[11.5px] font-semibold no-underline hover:no-underline", f === "waiting" ? "bg-oxblood text-white" : "border border-line bg-card text-ink-muted")}>Awaiting your reply <span className={f === "waiting" ? "text-white/80" : "text-oxblood"}>{waiting}</span></Link>
            </nav>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {inbox.length === 0 ? <Empty art="inbox">{inboxAll.length === 0 ? "No chats yet. Students write to you from the chat button in their dashboard." : "No conversation matches."}</Empty> : (
              <ul>
                {inbox.map((c) => (
                  <li key={c.userId} className="border-b border-line-soft last:border-b-0">
                    <Link href={listHref({ u: c.userId })} prefetch={false} className={clsx("flex gap-3 px-3.5 py-3 no-underline hover:bg-surface hover:no-underline", c.userId === target?.id && "bg-line-soft")}>
                      <span className="relative flex-none"><Avatar name={c.name} size={40} />{c.awaitingReply && <span aria-label="Awaiting your reply" className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-card bg-oxblood" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2"><span className={clsx("truncate text-[13px] text-ink", c.awaitingReply ? "font-bold" : "font-semibold")}>{c.name}</span><span className="shrink-0 text-[10.5px] text-ink-faint">{relative(c.lastAt)}</span></span>
                        <span className={clsx("mt-0.5 block truncate text-[12px] leading-[1.4]", c.awaitingReply ? "font-medium text-ink-body" : "text-ink-faint")}>{c.awaitingReply ? "" : "You: "}{c.lastBody}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className={clsx("flex min-h-[480px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card md:min-h-0", !target && "hidden md:flex")} aria-label="Conversation">
          {target ? (
            <>
              <header className="border-b border-line bg-gradient-to-b from-card to-surface p-3.5 sm:p-4">
                <Link href={listHref({ u: undefined })} className="mb-2 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-muted no-underline hover:no-underline md:hidden"><ArrowLeft className="size-4" aria-hidden />All chats</Link>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={nm(target.name, target.email)} size={46} />
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-display text-[17px] font-bold leading-tight text-ink">{nm(target.name, target.email)} <span className="rounded bg-line-soft px-1.5 py-1 text-[9.5px] font-semibold uppercase leading-none tracking-[0.08em] text-ink-muted">{target.role.toLowerCase()}</span></p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted">
                        <a href={`mailto:${target.email}`} className="inline-flex items-center gap-1 break-all no-underline hover:underline"><Mail className="size-3.5 flex-none" aria-hidden />{target.email}</a>
                        {target.phone && <a href={`tel:${target.phone}`} className="inline-flex items-center gap-1 no-underline hover:underline"><Phone className="size-3.5" aria-hidden />{target.phone}</a>}
                      </p>
                    </div>
                  </div>
                  <Link href={profileHref} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3 text-[12px] font-semibold text-ink no-underline hover:bg-surface hover:no-underline">Full profile <ExternalLink className="size-3.5" aria-hidden /></Link>
                </div>
                {target.role === "STUDENT" && (
                  <p className="mt-2.5 flex flex-wrap gap-1.5">
                    <StatusPill tone="stone">Joined {fmtDate(target.createdAt)}</StatusPill>
                    <StatusPill tone={target.emailVerified ? "green" : "amber"}>{target.emailVerified ? "Logged in" : "Link not opened"}</StatusPill>
                    <StatusPill tone={finished ? "indigo" : "stone"}>{finished} mock{finished === 1 ? "" : "s"} finished</StatusPill>
                    <StatusPill tone={bought ? "green" : "stone"}>{bought ? `${bought} purchase${bought === 1 ? "" : "s"}` : "Not bought yet"}</StatusPill>
                    <Link href={`/admin/students/${target.id}?tab=timeline`} className="self-center text-[11.5px] font-semibold">See everything they did</Link>
                  </p>
                )}
              </header>
              <ChatPanel key={target.id} toUserId={target.id} firstName={nm(target.name, target.email).split(/\s+/)[0]} messages={thread.map((m) => ({ id: m.id, body: m.body, createdAt: m.createdAt.toISOString(), fromThem: m.mine }))} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8"><Empty art="inbox">Pick a conversation on the left. Students write to you from the chat button on their dashboard, and you also get an email each time.</Empty></div>
          )}
        </section>
      </div>
    </PortalPage>
  );
}

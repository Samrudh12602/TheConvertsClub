"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { sendMessageAction } from "@/app/actions/messages";
import { MAX_MESSAGE_LENGTH } from "@/lib/message-limits";

export interface ChatLine { id: string; body: string; createdAt: string; fromThem: boolean }

/** Ready-made answers for the questions that come up most. `{name}` becomes the student's first name. Edit the wording here. */
export const QUICK_REPLIES: { label: string; text: string }[] = [
  { label: "Login help", text: "Hi {name}, no problem. Open the email titled \"Your login link\" and tap the button. If it is not in your inbox, check Spam or Promotions. If you still cannot find it, tell me and I will send a fresh link." },
  { label: "Start the free mock", text: "Hi {name}, your free mock is on your dashboard. Sit it on a laptop or desktop, in one go. You get your score and a full analysis the moment you submit." },
  { label: "Which pack?", text: "Hi {name}, tell me which exam you are taking (SNAP, XAT or both) and which colleges you are aiming for, and I will tell you which pack makes sense for you." },
  { label: "Payment help", text: "Sorry about that, {name}. Please send me the email you paid with and roughly when you paid, and I will check it right away." },
  { label: "Thanks", text: "Glad to help, {name}. Message me here any time." },
];

const IST = "Asia/Kolkata";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST });
const dayLabel = (d: Date, now: Date) => {
  if (dayKey(d) === dayKey(now)) return "Today";
  if (dayKey(d) === dayKey(new Date(now.getTime() - 86_400_000))) return "Yesterday";
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: IST });
};
const clock = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST }).toUpperCase();

/** The conversation with one student: bubbles with exact times, a composer, quick replies. Refreshes itself while open. */
export function ChatPanel({ toUserId, firstName, messages }: { toUserId: string; firstName: string; messages: ChatLine[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const last = messages[messages.length - 1]?.id;

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [last]);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, 10_000);
    return () => clearInterval(t);
  }, [router]);

  const send = () => {
    const body = text.trim();
    if (!body || pending) return;
    setError(null);
    start(async () => {
      const fd = new FormData();
      fd.set("body", body); fd.set("toUserId", toUserId);
      const r = await sendMessageAction(null, fd);
      if (r.ok) { setText(""); router.refresh(); } else setError(r.error);
    });
  };

  const now = new Date();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-[260px] flex-1 overflow-y-auto bg-paper px-3 py-4 sm:px-5" aria-live="polite">
        {messages.length === 0 && <p className="mx-auto max-w-[36ch] py-10 text-center text-[13px] leading-[1.6] text-ink-faint">No messages yet. Say hello below, or pick a quick reply.</p>}
        <ol className="flex flex-col gap-1.5">
          {messages.map((m, i) => {
            const d = new Date(m.createdAt);
            const sep = i === 0 || dayKey(d) !== dayKey(new Date(messages[i - 1].createdAt));
            return (
              <li key={m.id}>
                {sep && <p className="my-3 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{dayLabel(d, now)}</p>}
                <div className={`flex flex-col ${m.fromThem ? "items-start" : "items-end"}`}>
                  <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${m.fromThem ? "rounded-bl-md border border-line bg-card text-ink-body" : "rounded-br-md bg-night text-dark-text"}`}>
                    <p className="whitespace-pre-wrap text-pretty text-[13.5px] leading-[1.55]">{m.body}</p>
                  </div>
                  <p className="mt-0.5 px-1 text-[10.5px] leading-none text-ink-faint">{clock(d)}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div ref={end} />
      </div>
      <div className="border-t border-line bg-card p-3 sm:p-4">
        <div className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1" aria-label="Quick replies">
          {QUICK_REPLIES.map((q) => (
            <button key={q.label} type="button" onClick={() => { setText(q.text.replaceAll("{name}", firstName)); box.current?.focus(); }} className="whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] font-semibold text-ink-muted hover:border-ink hover:text-ink">{q.label}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2">
          <label className="sr-only" htmlFor="admin-chat-body">Message to {firstName}</label>
          <textarea ref={box} id="admin-chat-body" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} rows={3} maxLength={MAX_MESSAGE_LENGTH} placeholder={`Write to ${firstName}. Enter sends, Shift+Enter adds a line.`} className="min-h-[76px] flex-1 resize-y rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-base leading-[1.5] text-ink md:text-[13.5px]" />
          <button type="submit" disabled={pending || !text.trim()} aria-label="Send message" className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-brand text-white shadow-glow hover:brightness-110 disabled:opacity-50"><Send className="size-5" aria-hidden /></button>
        </form>
        {error && <p role="alert" className="mt-1.5 text-xs text-oxblood">{error}</p>}
        <p className="mt-1.5 text-[11px] text-ink-faint">They also get an email that you replied (at most one every 20 minutes).</p>
      </div>
    </div>
  );
}

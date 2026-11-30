"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send, X } from "lucide-react";
import { chatFetchAction, chatSendAction, type ChatMsg } from "@/app/actions/chat";
import { relative } from "@/lib/format";
import { MAX_MESSAGE_LENGTH } from "@/lib/message-limits";

const SEEN_KEY = "tcc-chat-seen";
const store = {
  get: () => { try { return localStorage.getItem(SEEN_KEY); } catch { return null; } },
  set: (v: string) => { try { localStorage.setItem(SEEN_KEY, v); } catch { /* private mode: the dot just shows again */ } },
};

/**
 * A chat bubble on every student page. It is the same conversation as Messages: what the student types reaches the team (the owner is
 * emailed at once) and replies show up here. It checks for replies every few seconds while open and about once a minute while closed.
 */
export function ChatWidget() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [seen, setSeen] = useState<string | null>(() => store.get());
  const end = useRef<HTMLDivElement>(null);
  const lastTeam = [...msgs].reverse().find((m) => !m.mine)?.id ?? null;
  const unread = !open && lastTeam !== null && lastTeam !== seen;

  const refresh = useCallback(async () => {
    const r = await chatFetchAction().catch(() => null);
    if (r?.ok) setMsgs(r.messages);
    setLoaded(true); // even if it failed: never leave "Loading…" up
  }, []);

  // A link from the "we replied" email (?chat=1) opens the chat straight away.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("chat") !== "1") return;
    const t = setTimeout(() => setOpen(true), 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void refresh(), 0);
    const t = setInterval(() => { if (!document.hidden) void refresh(); }, open ? 8_000 : 60_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [open, refresh]);
  /** Opening or closing counts everything up to now as read, so the dot only shows for replies that arrive while the chat is closed. */
  const toggle = (next: boolean) => { if (lastTeam) { store.set(lastTeam); setSeen(lastTeam); } setOpen(next); };
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: "end" }); }, [open, msgs.length]);

  if (path === "/student/messages") return null; // that page is the full chat already

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true); setError(null);
    const r = await chatSendAction(body).catch(() => ({ ok: false as const, error: "Something went wrong. Please try again." }));
    setSending(false);
    if (r.ok) { setMsgs(r.messages); setText(""); } else setError(r.error);
  };

  return (
    <div className="fixed bottom-4 right-3 z-40 flex flex-col items-end gap-3 sm:right-5">
      {open && (
        <section role="dialog" aria-label="Chat with The Converts Club" className="flex h-[min(520px,72vh)] w-[calc(100vw-24px)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-lift">
          <header className="flex items-center justify-between gap-3 bg-night px-4 py-3 text-dark-text">
            <div>
              <p className="text-[14px] font-bold leading-tight">Chat with us</p>
              <p className="mt-0.5 text-[11.5px] leading-tight text-dark-muted">Message us any time. We reply here and by email.</p>
            </div>
            <button type="button" onClick={() => toggle(false)} aria-label="Close chat" className="flex size-9 items-center justify-center rounded-lg hover:bg-white/10"><X className="size-5" aria-hidden /></button>
          </header>
          <div className="flex-1 overflow-y-auto bg-paper px-3 py-3" aria-live="polite">
            <p className="mb-3 max-w-[85%] rounded-xl border border-line border-l-[3px] border-l-oxblood bg-card px-3 py-2 text-[13px] leading-[1.55] text-ink-body">
              <span className="mb-1 block text-[11px] font-semibold leading-none text-oxblood">The Converts Club team</span>
              Hi! Ask us anything: how to start your free mock, which pack suits you, or a payment. We read every message.
            </p>
            {!loaded && <p className="text-center text-[12px] text-ink-faint">Loading…</p>}
            <ol className="flex flex-col gap-2">
              {msgs.map((m) => (
                <li key={m.id} className={`flex flex-col ${m.mine ? "items-end" : "items-start"}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 ${m.mine ? "bg-ink text-dark-text" : "border border-line border-l-[3px] border-l-oxblood bg-card text-ink-body"}`}>
                    {!m.mine && <p className="mb-1 text-[11px] font-semibold leading-none text-oxblood">The Converts Club team</p>}
                    <p className="whitespace-pre-wrap text-pretty text-[13px] leading-[1.55]">{m.body}</p>
                  </div>
                  <p className="mt-0.5 text-[10.5px] leading-none text-ink-faint">{relative(new Date(m.createdAt))}</p>
                </li>
              ))}
            </ol>
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="border-t border-line bg-card p-2.5">
            {error && <p role="alert" className="mb-1.5 text-xs text-oxblood">{error}</p>}
            <div className="flex items-end gap-2">
              <label className="sr-only" htmlFor="chat-body">Your message</label>
              <textarea id="chat-body" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} rows={2} maxLength={MAX_MESSAGE_LENGTH} placeholder="Type your message" className="min-h-11 flex-1 resize-none rounded-lg border border-line-strong bg-white px-3 py-2 text-base leading-[1.45] text-ink md:text-[13px]" />
              <button type="submit" disabled={sending || !text.trim()} aria-label="Send message" className="flex size-11 flex-none items-center justify-center rounded-lg bg-brand text-white shadow-glow hover:brightness-110 disabled:opacity-50"><Send className="size-[18px]" aria-hidden /></button>
            </div>
          </form>
        </section>
      )}
      <button type="button" onClick={() => toggle(!open)} aria-expanded={open} aria-label={open ? "Close chat" : unread ? "Open chat, you have a new reply" : "Open chat"} className="relative flex min-h-12 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white shadow-lift hover:brightness-110">
        <MessageCircle className="size-5" aria-hidden />{open ? "Close" : "Chat with us"}
        {unread && <span aria-hidden className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-white bg-gold" />}
      </button>
    </div>
  );
}

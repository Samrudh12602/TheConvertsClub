"use server";

import { audit } from "@/server/audit";
import { MessageError, getThread, sendMessage } from "@/server/messages";
import { rateLimit } from "@/server/ratelimit";
import { currentUser } from "@/server/session";

export type ChatMsg = { id: string; body: string; createdAt: string; mine: boolean };
export type ChatState = { ok: true; messages: ChatMsg[] } | { ok: false; error: string };

const recent = async (userId: string): Promise<ChatMsg[]> => (await getThread(userId)).slice(-60).map((m) => ({ id: m.id, body: m.body, createdAt: m.createdAt.toISOString(), mine: m.mine }));

/** The student's chat with the team, for the dashboard chat window. Students only; it is the same conversation as Messages. */
export async function chatFetchAction(): Promise<ChatState> {
  const user = await currentUser();
  if (!user || user.role !== "STUDENT") return { ok: false, error: "Sign in to chat." };
  return { ok: true, messages: await recent(user.id) };
}

export async function chatSendAction(body: string): Promise<ChatState> {
  const user = await currentUser();
  if (!user || user.role !== "STUDENT") return { ok: false, error: "Sign in to chat." };
  if (!(await rateLimit(`message:${user.id}`, 20, 600)).ok) return { ok: false, error: "You're sending messages too fast. Wait a few minutes." };
  try {
    await sendMessage({ id: user.id, name: user.name, role: user.role, isDemo: user.isDemo }, { body: String(body ?? "") });
    await audit({ actorId: user.id, action: "message.send", entity: "User", entityId: user.id });
    return { ok: true, messages: await recent(user.id) };
  } catch (e) {
    if (e instanceof MessageError) return { ok: false, error: e.message };
    console.error("chatSendAction failed", e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

import { db } from "@/lib/db";
import { MAX_MESSAGE_LENGTH } from "@/lib/message-limits";
import { sendEmail } from "@/server/email";
import { notify } from "@/server/notify";
import { alertOwner } from "@/server/owner-alerts";
import type { Role } from "@/generated/prisma/client";

export class MessageError extends Error {}

type Sender = { id: string; name: string | null; role: Role; isDemo: boolean };

/** Demo accounts only ever talk to demo admins and real accounts to real admins, so test chatter never reaches the real inbox. */
export async function adminsFor(isDemo: boolean) {
  const find = (demo: boolean) => db.user.findMany({ where: { role: "ADMIN", isDemo: demo, status: "ACTIVE", deletedAt: null }, orderBy: { createdAt: "asc" }, select: { id: true } });
  const own = await find(isDemo);
  // Only the real admin exists (the usual case) and the owner is trying the portal as the test student (Student mode): the message goes to them
  // rather than hitting a dead end. A real account is never sent to a demo admin.
  return own.length === 0 && isDemo ? find(false) : own;
}

const homeFor = (role: Role, id: string) => (role === "STUDENT" ? "/student/messages" : role === "MENTOR" ? "/mentor/messages" : `/admin/messages?u=${id}`);

/**
 * Admin -> a student or mentor (`toUserId` required), or student/mentor -> the team (stored once against the primary
 * admin; every admin is notified and can reply from the inbox).
 */
export async function sendMessage(sender: Sender, input: { body: string; toUserId?: string }) {
  const body = input.body.trim();
  if (!body) throw new MessageError("Write a message first.");
  if (body.length > MAX_MESSAGE_LENGTH) throw new MessageError(`Keep it under ${MAX_MESSAGE_LENGTH} characters.`);

  if (sender.role === "ADMIN") {
    if (!input.toUserId) throw new MessageError("Choose who to message.");
    const to = await db.user.findUnique({ where: { id: input.toUserId }, select: { id: true, role: true, status: true, deletedAt: true, email: true, isDemo: true } });
    if (!to || to.deletedAt || to.status !== "ACTIVE" || to.role === "ADMIN") throw new MessageError("That person can't be messaged.");
    await db.message.create({ data: { fromUserId: sender.id, toUserId: to.id, body } });
    await notify(to.id, { title: "New message from The Converts Club", body: body.slice(0, 140), href: homeFor(to.role, to.id) });
    // A student who has left the site would never see the reply, so email it too: at most one email per 20 minutes of conversation.
    if (to.role === "STUDENT" && !to.isDemo) {
      const emailed = await db.emailLog.findFirst({ where: { template: "team_reply", recipient: { equals: to.email, mode: "insensitive" }, createdAt: { gte: new Date(Date.now() - 20 * 60_000) } }, select: { id: true } });
      // "We replied to your message" is only true if they wrote first. When the team starts the chat, say so plainly.
      const theyWroteFirst = (await db.message.count({ where: { fromUserId: to.id, toUserId: { in: (await adminsFor(false)).map((a) => a.id) } } })) > 0;
      if (!emailed) await sendEmail({ template: theyWroteFirst ? "team_reply" : "team_message", to: to.email, url: "/student?chat=1", details: [{ k: theyWroteFirst ? "Our reply" : "Our message", v: body.length > 300 ? `${body.slice(0, 300)}…` : body }] });
    }
    return;
  }

  const admins = await adminsFor(sender.isDemo);
  if (admins.length === 0) throw new MessageError("No one is available to receive messages right now. Please email us instead.");
  await db.message.create({ data: { fromUserId: sender.id, toUserId: admins[0].id, body } });
  const [person, recipient] = await Promise.all([db.user.findUnique({ where: { id: sender.id }, select: { email: true, phone: true, createdAt: true } }), db.user.findUnique({ where: { id: admins[0].id }, select: { isDemo: true } })]);
  const who = sender.name?.replace(/\s*\(demo.*?\)/i, "") || person?.email.split("@")[0] || "Someone";
  const href = homeFor("ADMIN", sender.id);
  // In the app: a notification for each admin. By email: one message to the owner with the whole text and who it is from, not a 140-character snippet.
  await Promise.all(admins.map((a) => db.notification.create({ data: { userId: a.id, title: `New message from ${who}`, body: body.slice(0, 140), href } }).catch((e) => console.error("notification failed", e))));
  await alertOwner({
    title: `New message from ${who}`, body: body.length > 1500 ? `${body.slice(0, 1500)}…` : body, href, isDemo: recipient?.isDemo, // a demo admin never emails the owner; the test student reaching the real admin does
    details: [{ k: "From", v: who }, ...(person?.email ? [{ k: "Email", v: person.email }] : []), ...(person?.phone ? [{ k: "Phone", v: person.phone }] : []), ...(person ? [{ k: "Joined", v: person.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) }] : [])],
  });
}

/** The whole conversation between one student/mentor and the team (any admin), oldest first. */
export async function getThread(userId: string) {
  const rows = await db.message.findMany({
    where: { OR: [{ fromUserId: userId, to: { role: "ADMIN" } }, { toUserId: userId, from: { role: "ADMIN" } }] },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, body: true, createdAt: true, fromUserId: true },
  });
  return rows.reverse().map((m) => ({ id: m.id, body: m.body, createdAt: m.createdAt, mine: m.fromUserId === userId }));
}

/** Admin inbox: one row per student/mentor, newest activity first, flagged when the last word was theirs. */
export async function getInbox(isDemo: boolean) {
  // With no demo admin to receive them, the test student's messages come to the real admin (see adminsFor), so the real inbox lists them too.
  const withTest = !isDemo && (await db.user.count({ where: { role: "ADMIN", isDemo: true, status: "ACTIVE", deletedAt: null } })) === 0;
  const demoFilter = withTest ? undefined : isDemo; // undefined = real and test accounts alike
  const rows = await db.message.findMany({
    where: { OR: [{ from: { role: { not: "ADMIN" }, isDemo: demoFilter }, to: { role: "ADMIN" } }, { to: { role: { not: "ADMIN" }, isDemo: demoFilter }, from: { role: "ADMIN" } }] },
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { body: true, createdAt: true, from: { select: { id: true, name: true, role: true, email: true } }, to: { select: { id: true, name: true, role: true, email: true } } },
  });
  const seen = new Map<string, { userId: string; name: string; email: string; role: Role; lastBody: string; lastAt: Date; awaitingReply: boolean }>();
  for (const m of rows) {
    const other = m.from.role === "ADMIN" ? m.to : m.from;
    if (seen.has(other.id)) continue;
    seen.set(other.id, { userId: other.id, name: other.name?.replace(/\s*\(demo.*?\)/i, "") || other.email.split("@")[0], email: other.email, role: other.role, lastBody: m.body, lastAt: m.createdAt, awaitingReply: m.from.role !== "ADMIN" });
  }
  return [...seen.values()];
}

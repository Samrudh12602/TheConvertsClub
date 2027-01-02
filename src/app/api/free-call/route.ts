import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { FREE_CALL_TOPIC, freeCallMessage, freeCallSchema } from "@/lib/free-call";
import { adminInbox, sendEmail } from "@/server/email";
import { notify } from "@/server/notify";
import { rateLimit } from "@/server/ratelimit";

export const runtime = "nodejs";

/** A request for the free call. Saved to the admin inbox, with one email to the owner. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await rateLimit(`free-call:${ip}`, 3, 3600)).ok) return NextResponse.json({ error: "Too many requests from this connection. Try again in an hour." }, { status: 429 });

  const parsed = freeCallSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check your details." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true });

  const name = d.name.replace(/[\r\n]+/g, " ").trim();
  const message = freeCallMessage(d);
  await db.contactMessage.create({ data: { name, email: d.email.toLowerCase(), topic: FREE_CALL_TOPIC, message } });
  const inbox = adminInbox();
  if (inbox) await sendEmail({ template: "contact_message", to: inbox, replyTo: d.email, vars: { name, topic: FREE_CALL_TOPIC, message }, details: [{ k: "From", v: `${name} <${d.email}>` }, { k: "Phone", v: d.phone }, { k: "Best time", v: `${d.time} IST` }] });
  const admins = await db.user.findMany({ where: { role: "ADMIN", isDemo: false }, select: { id: true } });
  // The email above is the owner's one copy, so the in-app notice is not mirrored to email.
  await Promise.all(admins.map((a) => notify(a.id, { title: `Free call request: ${name}`, body: message.slice(0, 140), href: "/admin/inbox" }, { email: !inbox })));
  return NextResponse.json({ ok: true });
}

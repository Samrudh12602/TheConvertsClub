import { db } from "@/lib/db";
import { alertOwner } from "@/server/owner-alerts";

/** In-app notification (mirrors the important emails). Never throws. */
export async function notify(userId: string, n: { title: string; body?: string; href?: string }) {
  try {
    await db.notification.create({ data: { userId, ...n } });
    // Everything the admin is told about in the app also lands in the owner's inbox, instantly.
    const u = await db.user.findUnique({ where: { id: userId }, select: { role: true, isDemo: true } });
    if (u?.role === "ADMIN") await alertOwner({ title: n.title, body: n.body ?? n.title, href: n.href, isDemo: u.isDemo });
  } catch (e) {
    console.error("notify failed", e);
  }
}

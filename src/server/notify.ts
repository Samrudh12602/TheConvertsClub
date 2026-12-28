import { db } from "@/lib/db";
import { alertOwner } from "@/server/owner-alerts";

/**
 * In-app notification. Never throws. An admin's notice is also emailed to the owner, except:
 * mentor-side notices (/mentor...), because those events already send the mentor their own email, and
 * callers that pass email: false because they already emailed the owner about the same thing.
 */
export async function notify(userId: string, n: { title: string; body?: string; href?: string }, { email = true }: { email?: boolean } = {}) {
  try {
    await db.notification.create({ data: { userId, ...n } });
    if (!email || n.href?.startsWith("/mentor")) return;
    const u = await db.user.findUnique({ where: { id: userId }, select: { role: true, isDemo: true } });
    if (u?.role === "ADMIN") await alertOwner({ title: n.title, body: n.body ?? n.title, href: n.href, isDemo: u.isDemo });
  } catch (e) {
    console.error("notify failed", e);
  }
}

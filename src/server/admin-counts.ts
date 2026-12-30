import { cache } from "react";
import { adminDb } from "@/server/demo";
import { loadInbox } from "@/server/inbox";
import { loadContactMessages } from "@/server/admin-metrics";

/** The to-do list and contact messages, loaded once per request however many parts of the page ask. */
export const todoFor = cache(async (isDemo: boolean) => {
  const [groups, contacts] = await Promise.all([loadInbox(isDemo), adminDb().then(loadContactMessages)]);
  return { groups, contacts };
});

/** The number shown beside each tab in the sidebar. */
export async function navCounts(isDemo: boolean): Promise<Record<string, number>> {
  const { groups, contacts } = await todoFor(isDemo);
  const n = (...keys: string[]) => groups.filter((g) => keys.includes(g.key)).reduce((sum, g) => sum + g.total, 0);
  return {
    "/admin/inbox": groups.reduce((sum, g) => sum + g.total, 0) + contacts.length,
    "/admin/scheduler": n("requests", "unassigned", "panels"),
    "/admin/sessions": n("calls", "overdue"),
    "/admin/messages": n("messages"),
    "/admin/applications": n("applications"),
    "/admin/reviews": n("reviews"),
    "/admin/students": n("trials", "deletions"),
  };
}

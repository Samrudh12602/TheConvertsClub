"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { audit } from "@/server/audit";
import { FOLLOW_UPS_KEY } from "@/server/follow-up-switch";
import { rateLimit } from "@/server/ratelimit";
import { realAdmin } from "@/server/session";

/** Turns the automatic follow-up and sales emails on or off. Admin only. The login link and system emails are never affected. */
export async function setFollowUpsAction(formData: FormData): Promise<void> {
  const admin = await realAdmin();
  if (!admin) return;
  if (!(await rateLimit(`follow-ups-switch:${admin.id}`, 30, 600)).ok) return;
  const on = formData.get("on") === "true";
  await db.setting.upsert({ where: { key: FOLLOW_UPS_KEY }, update: { value: on }, create: { key: FOLLOW_UPS_KEY, value: on } });
  await audit({ actorId: admin.id, action: on ? "follow_ups.on" : "follow_ups.off", entity: "Setting", after: { followUpsOn: on } as never });
  revalidatePath("/admin/follow-ups");
}

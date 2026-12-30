import type { Settings } from "@/lib/settings";
import type { PiFocus, SessionType } from "@/generated/prisma/client";
import { isAdminOnly, needsSenior } from "@/server/scheduling";

export interface OptionMentor { id: string; tier: "SENIOR" | "JUNIOR"; isAdminMentor: boolean; user: { name: string | null } }

/** Who can take a session of this kind, the owner first. Strategy calls are only ever the owner's. */
export function mentorOptions(mentors: OptionMentor[], settings: Settings, type: SessionType, focus: PiFocus | null) {
  const senior = needsSenior(type, focus, settings.seniorRequiredFocuses);
  return mentors
    .filter((m) => (isAdminOnly(type) ? m.isAdminMentor : !senior || m.tier === "SENIOR"))
    .sort((a, b) => Number(b.isAdminMentor) - Number(a.isAdminMentor))
    .map((m) => ({ id: m.id, label: m.user.name?.replace(/\s*\(demo.*?\)/, "") ?? "Mentor" }));
}

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { roleHome } from "@/lib/roles";
import type { Role } from "@/generated/prisma/client";
import { outstandingDocs } from "@/server/legal-acceptance";
import { VIEW_AS_HEADER } from "@/lib/student-mode";

/** The signed-in user, re-read from the database (so suspensions and role changes apply immediately). */
export const currentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { studentProfile: true, mentorProfile: true },
  });
  if (!user || user.status !== "ACTIVE" || user.deletedAt) return null;
  // Student mode: the proxy sets this header only for an admin's own session, on the student portal's routes. Even so it is
  // honoured only for an admin, and only to become the test student (a demo student), never any real account.
  if (user.role === "ADMIN") {
    const as = (await headers()).get(VIEW_AS_HEADER);
    if (as) {
      const persona = await db.user.findUnique({ where: { id: as }, include: { studentProfile: true, mentorProfile: true } });
      if (persona && persona.role === "STUDENT" && persona.isDemo && persona.status === "ACTIVE" && !persona.deletedAt) return persona;
    }
  }
  return user;
});

/** The signed-in admin themselves, even inside Student mode (where `currentUser()` is the test student). */
export async function realAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const u = await db.user.findUnique({ where: { id: session.user.id } });
  return u && u.role === "ADMIN" && u.status === "ACTIVE" && !u.deletedAt ? u : null;
}

/** True while the admin is using the portal as the test student. */
export async function inStudentMode(): Promise<boolean> {
  return Boolean((await headers()).get(VIEW_AS_HEADER)) && (await currentUser())?.isDemo === true;
}

/**
 * Server-side role guard. Call at the top of every page, server action and route handler that touches
 * role-specific data. Admin may enter the mentor area (Mentor mode) only if they have a mentor profile.
 */
export async function requireRole(...roles: Role[]) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const allowed = roles.includes(user.role) || (user.role === "ADMIN" && roles.includes("MENTOR") && !!user.mentorProfile);
  if (!allowed) redirect(roleHome(user.role));
  // A temporary password (emailed by an admin) must be replaced before anything else is reachable.
  if (user.mustChangePassword) redirect("/set-password");
  // Every student and mentor must have accepted the current legal documents. This catches every way in
  // (password, Google, login link, invite, a guest checkout) and re-asks everyone when the text changes.
  if ((await outstandingDocs(user)).length > 0) redirect("/accept-terms");
  return user;
}

export async function requireMentor() {
  const user = await requireRole("MENTOR");
  if (!user.mentorProfile) redirect(roleHome(user.role));
  return { user, mentor: user.mentorProfile };
}

export async function requireStudent() {
  return requireRole("STUDENT");
}

export async function requireAdmin() {
  return requireRole("ADMIN");
}

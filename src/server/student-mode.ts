import { db } from "@/lib/db";
import { PERSONA_EMAIL, PERSONA_NAME } from "@/lib/student-mode";

/** The test student, created on first use. A demo account on a reserved address: it never gets mail, never mixes with real mentors or payments. */
export async function ensurePersona() {
  const existing = await db.user.findUnique({ where: { email: PERSONA_EMAIL } });
  if (existing) {
    if (!existing.isDemo || existing.role !== "STUDENT") throw new Error("The test student address is taken by a real account.");
    if (existing.status !== "ACTIVE" || existing.deletedAt) return db.user.update({ where: { id: existing.id }, data: { status: "ACTIVE", deletedAt: null } });
    const sp = await db.studentProfile.findUnique({ where: { userId: existing.id }, select: { welcomedAt: true, onboardedAt: true } });
    if (!sp) await db.studentProfile.create({ data: { userId: existing.id, welcomedAt: new Date(), onboardedAt: new Date(), targetInstitutes: [], weakAreas: [] } });
    else if (!sp.welcomedAt || !sp.onboardedAt) await db.studentProfile.update({ where: { userId: existing.id }, data: { welcomedAt: sp.welcomedAt ?? new Date(), onboardedAt: sp.onboardedAt ?? new Date() } });
    return existing;
  }
  return db.user.create({
    data: {
      email: PERSONA_EMAIL, name: PERSONA_NAME, role: "STUDENT", isDemo: true, status: "ACTIVE", emailVerified: new Date(),
      studentProfile: { create: { welcomedAt: new Date(), onboardedAt: new Date(), onboardingStep: 5, targetInstitutes: ["IIM Ahmedabad", "XLRI"], weakAreas: [] } },
    },
  });
}

/** Wipes what the admin created while testing: attempts, credits and tracked calls. The account itself stays. */
export async function resetPersona(userId: string) {
  await db.$transaction([
    db.mockAttempt.deleteMany({ where: { userId } }),
    db.mockAttemptArchive.deleteMany({ where: { userId } }),
    db.callTracker.deleteMany({ where: { studentId: userId } }),
    db.creditLedger.deleteMany({ where: { userId } }),
  ]);
}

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

/** Gives the test student a paid guidance or strategy call (a no-money order and its credit), so the scheduling flow can be tried end to end. */
export async function grantTestCall(userId: string, slug: "guidance-call" | "strategy-call", adminId: string) {
  const product = await db.product.findUnique({ where: { slug }, select: { id: true } });
  if (!product) throw new Error("That product doesn't exist.");
  const kind = slug === "guidance-call" ? "TRIAL_GUIDANCE" : "STRATEGY_DIRECT";
  await db.$transaction(async (tx) => {
    await tx.order.create({ data: { userId, productId: product.id, listPricePaise: 0, discountPaise: 0, amountPaise: 0, status: "PAID", guestName: PERSONA_NAME, guestEmail: PERSONA_EMAIL, guestPhone: "9999999999" } });
    await tx.creditLedger.create({ data: { userId, kind, type: "GRANT", delta: 1, reason: "Student mode: test call", createdById: adminId } });
  });
}

/** Wipes what the admin created while testing: attempts, credits and tracked calls. The account itself stays. */
export async function resetPersona(userId: string) {
  await db.$transaction([
    db.mockAttempt.deleteMany({ where: { userId } }),
    db.mockAttemptArchive.deleteMany({ where: { userId } }),
    db.callTracker.deleteMany({ where: { studentId: userId } }),
    db.guidanceBooking.deleteMany({ where: { userId } }),
    db.order.deleteMany({ where: { userId } }),
    db.creditLedger.deleteMany({ where: { userId } }),
  ]);
}

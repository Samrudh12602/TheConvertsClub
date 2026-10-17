"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { audit } from "@/server/audit";
import { adjustCredit, lockUser } from "@/server/credits";
import { realAdmin } from "@/server/session";
import { ensurePersona, grantTestCall, resetPersona } from "@/server/student-mode";
import { STUDENT_MODE_COOKIE, STUDENT_MODE_STAGES, parseModeCookie, type ModeStage } from "@/lib/student-mode";

const stageOf = (v: unknown): ModeStage => (STUDENT_MODE_STAGES.includes(v as ModeStage) ? (v as ModeStage) : "mocks");

async function setCookie(personaId: string, stage: ModeStage) {
  (await cookies()).set(STUDENT_MODE_COOKIE, `${personaId}.${stage}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
}

/** Opens the student portal as the test student. Admin only. */
export async function enterStudentModeAction(fd?: FormData) {
  const admin = await realAdmin();
  if (!admin) redirect("/login");
  const persona = await ensurePersona();
  const current = parseModeCookie((await cookies()).get(STUDENT_MODE_COOKIE)?.value);
  await setCookie(persona.id, current?.personaId === persona.id ? current.stage : stageOf(fd?.get("stage") ?? "mocks"));
  await audit({ actorId: admin.id, action: "student_mode.enter", entity: "User", entityId: persona.id });
  redirect("/student");
}

export async function exitStudentModeAction() {
  (await cookies()).delete(STUDENT_MODE_COOKIE);
  redirect("/admin");
}

export async function setStudentModeStageAction(fd: FormData) {
  const admin = await realAdmin();
  if (!admin) redirect("/login");
  const persona = await ensurePersona();
  await setCookie(persona.id, stageOf(fd.get("stage")));
  revalidatePath("/student", "layout");
  redirect("/student");
}

const PACKS = {
  mocks: [["SNAP_MOCK", 3], ["SNAP_TEST_MOCK", 1], ["CAT_MOCK", 3], ["XAT_MOCK", 3]],
  interview: [["PI", 2], ["GD", 1], ["WAT", 1], ["SOP_BASIC", 1]],
} as const;

/** Gives the test student free credits so the booking, mock and review screens can be tried end to end. */
export async function giveTestCreditsAction(fd: FormData) {
  const admin = await realAdmin();
  if (!admin) redirect("/login");
  const persona = await ensurePersona();
  const pack = PACKS[String(fd.get("pack")) as keyof typeof PACKS];
  if (pack) {
    await db.$transaction(async (tx) => {
      await lockUser(tx, persona.id);
      for (const [kind, delta] of pack) await adjustCredit(tx, { userId: persona.id, kind, delta, reason: "Student mode: test credits", createdById: admin.id });
    });
  }
  revalidatePath("/student", "layout");
  redirect("/student");
}

/** Gives the test student a paid guidance or strategy call to schedule. */
export async function giveTestCallAction(fd: FormData) {
  const admin = await realAdmin();
  if (!admin) redirect("/login");
  const persona = await ensurePersona();
  const slug = String(fd.get("slug")) === "strategy-call" ? "strategy-call" : "guidance-call";
  await grantTestCall(persona.id, slug, admin.id);
  revalidatePath("/student", "layout");
  redirect("/student/guidance");
}

export async function resetStudentModeAction() {
  const admin = await realAdmin();
  if (!admin) redirect("/login");
  const persona = await ensurePersona();
  await resetPersona(persona.id);
  await audit({ actorId: admin.id, action: "student_mode.reset", entity: "User", entityId: persona.id });
  revalidatePath("/student", "layout");
  redirect("/student");
}

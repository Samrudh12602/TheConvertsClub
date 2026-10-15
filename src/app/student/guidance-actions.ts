"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStudent } from "@/server/session";
import { rateLimit } from "@/server/ratelimit";
import { GuidanceError, confirmTime, submitSlots, suggestChange } from "@/server/guidance-booking";

type Result = { ok: true; message: string } | { ok: false; error: string };

const fail = (e: unknown): Result => {
  if (e instanceof GuidanceError) return { ok: false, error: e.message };
  console.error(e);
  return { ok: false, error: "Something went wrong. Please try again." };
};

async function who() {
  const user = await requireStudent();
  if (!(await rateLimit(`guidance:${user.id}`, 30, 600)).ok) throw new GuidanceError("Too many requests. Wait a minute and try again.");
  return user;
}
const done = () => { revalidatePath("/student", "layout"); };
const id = z.string().min(5).max(40);

/** Sends the two windows the student picked. */
export async function chooseGuidanceSlotsAction(orderId: string, slots: string[]): Promise<Result> {
  try {
    const user = await who();
    await submitSlots(user.id, id.parse(orderId), slots);
    done();
    return { ok: true, message: "Sent. You'll get an email with the Zoom link once we set the exact time." };
  } catch (e) { return fail(e); }
}

export async function confirmGuidanceTimeAction(orderId: string): Promise<Result> {
  try {
    const user = await who();
    await confirmTime(user.id, id.parse(orderId));
    done();
    return { ok: true, message: "Confirmed. See you on Zoom." };
  } catch (e) { return fail(e); }
}

export async function suggestGuidanceChangeAction(orderId: string, note: string, slots: string[]): Promise<Result> {
  try {
    const user = await who();
    await suggestChange(user.id, id.parse(orderId), note, slots);
    done();
    return { ok: true, message: "Sent to us. We'll come back with a new time." };
  } catch (e) { return fail(e); }
}

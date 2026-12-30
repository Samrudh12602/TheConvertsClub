import type { SessionType } from "@/generated/prisma/client";

/** Strategy and guidance calls are only marked done or not done. Interviews and GDs get a scorecard. */
export const CALL_TYPES: SessionType[] = ["STRATEGY_CALL", "STRATEGY_DIRECT", "GUIDANCE", "TRIAL_GUIDANCE"];
export const isCallType = (t: string) => (CALL_TYPES as string[]).includes(t);

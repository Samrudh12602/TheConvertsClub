import { z } from "zod";

/** The free 15-minute call: saved as a contact message under this topic, so it sits in the admin inbox. */
export const FREE_CALL_TOPIC = "Free 15-minute call";
export const CALL_TIMES = ["Morning (10 am to 1 pm)", "Afternoon (1 to 5 pm)", "Evening (5 to 9 pm)", "Night (9 pm to 12 am)"] as const;

export const freeCallSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  phone: z.string().trim().max(20).refine((v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 10, "Enter a phone number with at least 10 digits"),
  time: z.enum(CALL_TIMES),
  about: z.string().trim().max(500, "Keep it under 500 characters").default(""),
  website: z.string().optional(), // honeypot
});

export const freeCallMessage = (d: { phone: string; time: string; about: string }) =>
  [`Phone: ${d.phone}`, `Best time: ${d.time} IST`, d.about ? `About: ${d.about}` : ""].filter(Boolean).join("\n");

/** The phone number inside a saved free-call message, or null. */
export const phoneFromMessage = (message: string): string | null => /^Phone: (.+)$/m.exec(message)?.[1] ?? null;

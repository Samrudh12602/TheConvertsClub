/**
 * One-to-one calls: the 30-minute guidance call and the 45-minute detailed strategy call. They are on sale all the time, even while
 * interview prep (GD/PI) is "coming soon". The buyer gives a phone number at checkout, picks two 2-hour windows afterwards, the
 * owner sets the exact time and the buyer gets a Zoom link (see guidance-slots.ts and server/guidance-booking.ts). Buying one never opens the interview-prep part of the student portal.
 */
/** The 15-minute call to go through one mock with the owner, offered on the result page after every mock. Booked like a guidance call; it uses the same credit kind. */
export const REVIEW_CALL_SLUG = "review-call";
export const GUIDANCE_SLUGS = ["guidance-call", "strategy-call", REVIEW_CALL_SLUG] as const;
/** Credit kinds those products grant (and session types they are booked as). */
export const GUIDANCE_KINDS = ["TRIAL_GUIDANCE", "STRATEGY_DIRECT"] as const;

export const isGuidanceSlug = (slug: string) => (GUIDANCE_SLUGS as readonly string[]).includes(slug);

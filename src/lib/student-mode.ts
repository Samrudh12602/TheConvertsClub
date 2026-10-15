/**
 * Student mode: the admin uses the student portal as a test student ("Preview Student", a demo account on a reserved
 * address, so no mail leaves and no real student, mentor or payment is ever touched).
 *
 * The admin's own cookie holds `<personaId>.<stage>`. The proxy turns it into a request header, but only on the student
 * portal's own routes and only for an admin session, and `currentUser()` then returns the test student for that request.
 */
export const STUDENT_MODE_COOKIE = "tcc_sm";
export const VIEW_AS_HEADER = "x-tcc-view-as";
export const PERSONA_EMAIL = "preview.student@demo.convertclub.test";
export const PERSONA_NAME = "Preview Student";

export const STUDENT_MODE_STAGES = ["new", "mocks", "gdpi"] as const;
export type ModeStage = (typeof STUDENT_MODE_STAGES)[number];

export const STAGE_LABEL: Record<ModeStage, { label: string; blurb: string }> = {
  new: { label: "New student", blurb: "Has not bought anything yet" },
  mocks: { label: "Bought mocks", blurb: "SNAP mocks only, the rest locked" },
  gdpi: { label: "Full portal", blurb: "Interview prep, sessions, reviews" },
};

/** Routes the student portal uses. Student mode only applies on these, so the rest of the admin console stays the admin. */
const PREFIXES = ["/student", "/exam", "/checkout", "/api/mock-images", "/api/mocks", "/api/reviews", "/api/notifications", "/api/account", "/api/profile-docs", "/api/files", "/api/receipts", "/api/avatar"];
export const isStudentModePath = (pathname: string) => PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function parseModeCookie(v: string | undefined | null): { personaId: string; stage: ModeStage } | null {
  if (!v) return null;
  const i = v.lastIndexOf(".");
  if (i < 1) return null;
  const stage = v.slice(i + 1) as ModeStage;
  const personaId = v.slice(0, i);
  if (!STUDENT_MODE_STAGES.includes(stage) || !/^[a-z0-9]{8,40}$/i.test(personaId)) return null;
  return { personaId, stage };
}

/**
 * The timing rules for the automatic follow-up emails to free-mock sign-ups, in one place. `freeMockFollowUps` (what actually sends) and
 * the admin Follow-ups page (what will be sent, and when) both read these numbers, so the page can never promise something the job won't do.
 */
export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

export const FOLLOW_UP = {
  /** Never started: first email this long after sign-up, only for sign-ups under `startWindowDays` old. */
  startAfterH: 3, startWindowDays: 5,
  /** Never started: the last reminder this long after the first email. */
  start2AfterH: 44,
  /** Started and left: this long after the mock's time ran out, within `unfinishedWindowDays`. */
  unfinishedAfterH: 2, unfinishedWindowDays: 7,
  /** Finished a free mock: the pack offer this long after submitting, within `packWindowDays`. */
  packAfterH: 20, packWindowDays: 6,
  /** The second pack note, this long after the first. */
  pack2AfterH: 84,
} as const;

/** The follow-ups run once a day at 04:30 UTC (10:00 IST). See vercel.json. */
export const CRON_UTC = { hour: 4, minute: 30 } as const;

export type FollowUpTemplate = "free_mock_start" | "free_mock_start_2" | "free_mock_unfinished" | "free_mock_pack" | "free_mock_pack_2";

export interface FollowUpFacts {
  createdAt: Date;
  bought: boolean;
  /** Free test-mock attempts only. */
  attempts: { status: string; endsAt: Date; submittedAt: Date | null }[];
  /** When each follow-up email was last sent to this person. */
  sent: Partial<Record<FollowUpTemplate, Date>>;
}

export type FollowUpState = "bought" | "finished" | "in_progress" | "not_started";

export interface FollowUpPlan {
  state: FollowUpState;
  /** The next email and the earliest moment it is allowed to go. It leaves with the first daily run after that. */
  next: { template: FollowUpTemplate; due: Date } | null;
  /** Plain words for the admin: why there is, or is not, a next email. */
  note: string;
}

const at = (d: Date, ms: number) => new Date(d.getTime() + ms);

/** What this person is up to and which automatic email, if any, is still to come. */
export function planFollowUp(f: FollowUpFacts, now = new Date()): FollowUpPlan {
  const F = FOLLOW_UP;
  if (f.bought) return { state: "bought", next: null, note: "Bought. No more follow-up emails." };

  const submitted = f.attempts.filter((a) => a.status === "SUBMITTED" && a.submittedAt).map((a) => a.submittedAt as Date).sort((a, b) => b.getTime() - a.getTime());
  if (submitted.length) {
    const s = submitted[0];
    const pack = f.sent.free_mock_pack;
    if (!pack) {
      if (now.getTime() >= s.getTime() + F.packWindowDays * DAY_MS) return { state: "finished", next: null, note: "Finished a mock, but the pack offer window has passed." };
      return { state: "finished", next: { template: "free_mock_pack", due: at(s, F.packAfterH * HOUR_MS) }, note: "Finished the free mock. Pack offer is next." };
    }
    if (!f.sent.free_mock_pack_2) return { state: "finished", next: { template: "free_mock_pack_2", due: at(pack, F.pack2AfterH * HOUR_MS) }, note: "Pack offer sent. One more note is next." };
    return { state: "finished", next: null, note: "Both pack emails sent. Sequence finished." };
  }

  const open = f.attempts.filter((a) => a.status === "IN_PROGRESS").sort((a, b) => b.endsAt.getTime() - a.endsAt.getTime())[0];
  if (open) {
    if (f.sent.free_mock_unfinished) return { state: "in_progress", next: null, note: "Reminded about the unfinished mock. Sequence finished." };
    if (now.getTime() >= open.endsAt.getTime() + F.unfinishedWindowDays * DAY_MS) return { state: "in_progress", next: null, note: "Left a mock unfinished, but the reminder window has passed." };
    return { state: "in_progress", next: { template: "free_mock_unfinished", due: at(open.endsAt, F.unfinishedAfterH * HOUR_MS) }, note: "Started a mock and has not submitted it." };
  }

  const start = f.sent.free_mock_start;
  if (!start) {
    if (now.getTime() >= f.createdAt.getTime() + F.startWindowDays * DAY_MS) return { state: "not_started", next: null, note: "Never started, and the first-email window has passed." };
    return { state: "not_started", next: { template: "free_mock_start", due: at(f.createdAt, F.startAfterH * HOUR_MS) }, note: "Has not started the free mock." };
  }
  if (!f.sent.free_mock_start_2) return { state: "not_started", next: { template: "free_mock_start_2", due: at(start, F.start2AfterH * HOUR_MS) }, note: "Still has not started. A last reminder is next." };
  return { state: "not_started", next: null, note: "Both reminders sent and still has not started. Sequence finished." };
}

/** The first daily run at or after `due` (and never in the past): when the email actually goes out. */
export function runAfter(due: Date, now = new Date()): Date {
  const from = new Date(Math.max(due.getTime(), now.getTime()));
  const run = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate(), CRON_UTC.hour, CRON_UTC.minute));
  return run.getTime() >= from.getTime() ? run : new Date(run.getTime() + DAY_MS);
}

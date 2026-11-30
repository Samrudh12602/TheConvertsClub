/**
 * Where a student is, from sign-up to customer, in one place so the Students list and the student page say the same thing.
 * Each step is a plain yes or no from the database; nothing here guesses.
 */
export interface JourneyFacts {
  /** They opened the login link (or signed in another way) at least once. */
  openedLink: boolean;
  startedMock: boolean;
  finishedMock: boolean;
  bought: boolean;
}

export type JourneyStage = "link_not_opened" | "opened_link" | "mock_running" | "finished_mock" | "customer";
type Tone = "green" | "amber" | "indigo" | "stone" | "oxblood";

export const STAGE_LABEL: Record<JourneyStage, { label: string; tone: Tone }> = {
  link_not_opened: { label: "Link not opened", tone: "amber" },
  opened_link: { label: "Logged in, no mock yet", tone: "stone" },
  mock_running: { label: "Mock started", tone: "indigo" },
  finished_mock: { label: "Finished a mock", tone: "indigo" },
  customer: { label: "Customer", tone: "green" },
};

export function journeyStage(f: JourneyFacts): JourneyStage {
  if (f.bought) return "customer";
  if (f.finishedMock) return "finished_mock";
  if (f.startedMock) return "mock_running";
  if (f.openedLink) return "opened_link";
  return "link_not_opened";
}

/** The five steps shown as a tracker. "Signed up" is always done. */
export function journeySteps(f: JourneyFacts): { key: string; label: string; done: boolean }[] {
  return [
    { key: "signup", label: "Signed up", done: true },
    { key: "link", label: "Opened link", done: f.openedLink || f.startedMock || f.finishedMock || f.bought },
    { key: "start", label: "Started a mock", done: f.startedMock || f.finishedMock },
    { key: "finish", label: "Finished a mock", done: f.finishedMock },
    { key: "buy", label: "Bought", done: f.bought },
  ];
}

import { describe, expect, it } from "vitest";
import { journeyStage, journeySteps } from "./student-journey";

const none = { openedLink: false, startedMock: false, finishedMock: false, bought: false };

describe("journeyStage", () => {
  it("walks from link-not-opened to customer", () => {
    expect(journeyStage(none)).toBe("link_not_opened");
    expect(journeyStage({ ...none, openedLink: true })).toBe("opened_link");
    expect(journeyStage({ ...none, openedLink: true, startedMock: true })).toBe("mock_running");
    expect(journeyStage({ ...none, startedMock: true, finishedMock: true })).toBe("finished_mock");
    expect(journeyStage({ ...none, finishedMock: true, bought: true })).toBe("customer");
  });
});

describe("journeySteps", () => {
  it("always has signed up done, and marks later steps done when a later step is", () => {
    expect(journeySteps(none).map((s) => s.done)).toEqual([true, false, false, false, false]);
    // They must have opened the link to have started a mock, even if we never recorded the login.
    expect(journeySteps({ ...none, startedMock: true }).map((s) => s.done)).toEqual([true, true, true, false, false]);
    expect(journeySteps({ ...none, bought: true }).map((s) => s.done)).toEqual([true, true, false, false, true]);
  });
});

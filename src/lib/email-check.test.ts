import { describe, expect, it } from "vitest";
import { isDisposableEmail, suggestEmailFix } from "./email-check";

describe("suggestEmailFix", () => {
  it("offers the right domain for a common typo and keeps the name part", () => {
    expect(suggestEmailFix("Rohit.K@gmial.com")).toBe("rohit.k@gmail.com");
    expect(suggestEmailFix("a@gmail.con")).toBe("a@gmail.com");
    expect(suggestEmailFix("a@yahooo.com")).toBe("a@yahoo.com");
  });
  it("leaves correct and unknown addresses alone", () => {
    expect(suggestEmailFix("a@gmail.com")).toBeNull();
    expect(suggestEmailFix("a@iimb.ac.in")).toBeNull();
    expect(suggestEmailFix("nonsense")).toBeNull();
    expect(suggestEmailFix("")).toBeNull();
  });
});

describe("isDisposableEmail", () => {
  it("catches throwaway inboxes, whatever the case", () => {
    expect(isDisposableEmail("x@Mailinator.com")).toBe(true);
    expect(isDisposableEmail("x@yopmail.com")).toBe(true);
  });
  it("lets real mailboxes through", () => {
    expect(isDisposableEmail("x@gmail.com")).toBe(false);
    expect(isDisposableEmail("x@company.in")).toBe(false);
    expect(isDisposableEmail("")).toBe(false);
  });
});

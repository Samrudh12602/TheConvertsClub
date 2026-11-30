import { describe, expect, it } from "vitest";
import { TEMPLATES, fill } from "./email-templates";

const SALES = ["quickstart_link", "free_mock_start", "free_mock_start_2", "free_mock_unfinished", "free_mock_pack", "free_mock_pack_2", "crosssell_xat", "abandoned_checkout", "team_reply", "team_message"] as const;
const VARS = { name: "Asha", exam: "SNAP", product: "SNAP Mocks" };

describe("sales and follow-up emails", () => {
  for (const key of SALES) {
    const t = TEMPLATES[key];
    it(`${key} fills completely, with no em dash, no CAT and no tier`, () => {
      const text = [t.subject, t.head, t.body, t.footer ?? "", t.cta ?? ""].map((x) => fill(x, VARS)).join("\n");
      expect(text).not.toMatch(/\{\w+\}/);
      expect(text).not.toContain("—");
      expect(text).not.toMatch(/\bCAT\b/);
      expect(text.toLowerCase()).not.toMatch(/tier|platinum|silver/);
    });
  }
  it("the new-sign-up login email says it works once and never expires, and the standard one still says 24 hours", () => {
    expect(TEMPLATES.quickstart_link.body).toMatch(/works once and never expires/);
    expect(TEMPLATES.quickstart_link.body).toMatch(/password/);
    expect(TEMPLATES.magic_link.body).toMatch(/24 hours/);
  });
  it("every sales email that sells has a button", () => {
    for (const k of ["free_mock_start", "free_mock_start_2", "free_mock_unfinished", "free_mock_pack", "free_mock_pack_2", "crosssell_xat", "abandoned_checkout"] as const) expect(TEMPLATES[k].cta).toBeTruthy();
  });
});

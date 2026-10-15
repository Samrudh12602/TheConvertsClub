import { beforeEach, describe, expect, it, vi } from "vitest";

const sendEmail = vi.fn(async (a: unknown) => { void a; return { status: "SENT" as const }; });
vi.mock("@/server/email", () => ({ sendEmail: (a: unknown) => sendEmail(a) }));

import { alertOwner, ownerEmail, who } from "./owner-alerts";

describe("owner alerts", () => {
  beforeEach(() => { sendEmail.mockClear(); delete process.env.OWNER_ALERT_EMAIL; process.env.ADMIN_EMAIL = "owner@example.com"; });

  it("emails the owner's own address, with the title and a link", async () => {
    await alertOwner({ title: "New payment ₹199: Guidance call", body: "Asha paid.", href: "/admin/students/x" });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ template: "owner_alert", to: "owner@example.com", url: "/admin/students/x", vars: { title: "New payment ₹199: Guidance call", body: "Asha paid." } }));
  });
  it("lets OWNER_ALERT_EMAIL win and falls back to the owner's Gmail", () => {
    process.env.OWNER_ALERT_EMAIL = "alerts@example.com";
    expect(ownerEmail()).toBe("alerts@example.com");
    delete process.env.OWNER_ALERT_EMAIL; delete process.env.ADMIN_EMAIL;
    expect(ownerEmail()).toBe("samdhaimodkar@gmail.com");
  });
  it("stays quiet for demo and test accounts", async () => {
    await alertOwner({ title: "x", isDemo: true });
    expect(sendEmail).not.toHaveBeenCalled();
  });
  it("never throws, even when the mail fails", async () => {
    sendEmail.mockRejectedValueOnce(new Error("smtp down"));
    await expect(alertOwner({ title: "x" })).resolves.toBeUndefined();
  });
  it("describes a person without demo tags", () => {
    expect(who({ name: "Asha (demo)", email: "a@b.in", phone: "98" })).toBe("Asha · a@b.in · 98");
    expect(who({})).toBe("a student");
  });
});

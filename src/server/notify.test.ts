import { beforeEach, describe, expect, it, vi } from "vitest";

const { create, findUnique, alertOwner } = vi.hoisted(() => ({
  create: vi.fn(async () => ({})),
  findUnique: vi.fn(async () => ({ role: "ADMIN", isDemo: false })),
  alertOwner: vi.fn(async () => {}),
}));
vi.mock("@/lib/db", () => ({ db: { notification: { create }, user: { findUnique } } }));
vi.mock("@/server/owner-alerts", () => ({ alertOwner }));

import { notify } from "./notify";

describe("notify: one email per event", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("emails the owner for an admin notice", async () => {
    await notify("a", { title: "Deletion requested", href: "/admin/students/1" });
    expect(alertOwner).toHaveBeenCalledTimes(1);
  });

  it("stays in the app when the caller has already emailed", async () => {
    await notify("a", { title: "Approve a request", href: "/admin/scheduler" }, { email: false });
    expect(create).toHaveBeenCalledTimes(1);
    expect(alertOwner).not.toHaveBeenCalled();
  });

  it("does not repeat mentor-side notices, which have their own email", async () => {
    await notify("a", { title: "Tomorrow: Mock PI", href: "/mentor/sessions/1?n=r24" });
    expect(create).toHaveBeenCalledTimes(1);
    expect(alertOwner).not.toHaveBeenCalled();
  });
});

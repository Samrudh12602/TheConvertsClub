import { beforeEach, describe, expect, it, vi } from "vitest";

type Admin = { id: string; isDemo: boolean };
let admins: Admin[] = [];
vi.mock("@/lib/db", () => ({
  db: { user: { findMany: async ({ where }: { where: { role: string; isDemo: boolean } }) => admins.filter((a) => a.isDemo === where.isDemo).map((a) => ({ id: a.id })) } },
}));
vi.mock("@/server/notify", () => ({ notify: vi.fn() }));
vi.mock("@/server/email", () => ({ sendEmail: vi.fn() }));

import { adminsFor } from "./messages";

beforeEach(() => { admins = []; });

describe("adminsFor", () => {
  it("sends a real student's message to the real admin", async () => {
    admins = [{ id: "real", isDemo: false }, { id: "demo", isDemo: true }];
    expect(await adminsFor(false)).toEqual([{ id: "real" }]);
  });
  it("keeps test chatter with the demo admin when there is one", async () => {
    admins = [{ id: "real", isDemo: false }, { id: "demo", isDemo: true }];
    expect(await adminsFor(true)).toEqual([{ id: "demo" }]);
  });
  it("lets the test student reach the real admin when no demo admin exists, instead of a dead end", async () => {
    admins = [{ id: "real", isDemo: false }];
    expect(await adminsFor(true)).toEqual([{ id: "real" }]);
  });
  it("never sends a real student's message anywhere when there is no real admin", async () => {
    admins = [{ id: "demo", isDemo: true }];
    expect(await adminsFor(false)).toEqual([]);
  });
});

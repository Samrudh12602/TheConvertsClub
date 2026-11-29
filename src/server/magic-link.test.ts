import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = { identifier: string; token: string; expires: Date };
const rows: Row[] = [];
let account: { mustChangePassword: boolean; passwordHash: string | null } | null = null;

vi.mock("@/lib/db", () => ({
  db: {
    user: { findUnique: async () => account },
    verificationToken: { create: async ({ data }: { data: Row }) => { rows.push(data); return data; } },
  },
}));
vi.mock("@/lib/env", () => ({ appUrl: () => "https://example.test" }));

import { NEVER_EXPIRES, createLoginLink, isPendingFirstLogin } from "./magic-link";

beforeEach(() => { rows.length = 0; account = null; process.env.AUTH_SECRET = "test-secret"; });

describe("isPendingFirstLogin", () => {
  it("is true only for an account that must set a password and has none", () => {
    expect(isPendingFirstLogin({ mustChangePassword: true, passwordHash: null })).toBe(true);
    expect(isPendingFirstLogin({ mustChangePassword: false, passwordHash: null })).toBe(false); // a Google or guest-checkout account
    expect(isPendingFirstLogin({ mustChangePassword: true, passwordHash: "x" })).toBe(false); // a mentor on a temporary password
    expect(isPendingFirstLogin(null)).toBe(false);
  });
});

describe("createLoginLink expiry", () => {
  it("never expires for a /start sign-up that has not logged in yet", async () => {
    account = { mustChangePassword: true, passwordHash: null };
    await createLoginLink("New@Student.in", "/student");
    expect(rows).toHaveLength(1);
    expect(rows[0].expires.getTime()).toBe(NEVER_EXPIRES.getTime());
    expect(rows[0].identifier).toBe("new@student.in");
  });
  it("expires in 24 hours for everyone else", async () => {
    account = { mustChangePassword: false, passwordHash: "hash" };
    const before = Date.now();
    await createLoginLink("old@student.in");
    const ttl = rows[0].expires.getTime() - before;
    expect(ttl).toBeGreaterThan(23.9 * 3_600_000);
    expect(ttl).toBeLessThan(24.1 * 3_600_000);
  });
  it("expires in 24 hours when there is no account yet", async () => {
    await createLoginLink("nobody@x.in");
    expect(rows[0].expires.getTime() - Date.now()).toBeLessThan(25 * 3_600_000);
  });
  it("gives each link its own random token and stores only a hash of it", async () => {
    account = { mustChangePassword: true, passwordHash: null };
    const a = await createLoginLink("a@b.in");
    const b = await createLoginLink("a@b.in");
    const tok = (u: string) => new URL(u).searchParams.get("token") as string;
    expect(tok(a)).not.toBe(tok(b));
    expect(rows.some((r) => r.token === tok(a))).toBe(false);
    expect(a).toContain("callbackUrl=");
  });
});

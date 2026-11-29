import { beforeEach, describe, expect, it, vi } from "vitest";

let row: { value: unknown } | null = null;
let fail = false;
vi.mock("@/lib/db", () => ({ db: { setting: { findUnique: async () => { if (fail) throw new Error("db down"); return row; } } } }));

import { followUpsEnabled } from "./follow-up-switch";

beforeEach(() => { row = null; fail = false; });

describe("followUpsEnabled", () => {
  it("is on by default, before anyone has touched the switch", async () => { expect(await followUpsEnabled()).toBe(true); });
  it("is on when switched on and off when switched off", async () => {
    row = { value: true }; expect(await followUpsEnabled()).toBe(true);
    row = { value: false }; expect(await followUpsEnabled()).toBe(false);
  });
  it("stays on if the setting cannot be read, so a database blip never silently stops the emails", async () => {
    fail = true; expect(await followUpsEnabled()).toBe(true);
  });
});

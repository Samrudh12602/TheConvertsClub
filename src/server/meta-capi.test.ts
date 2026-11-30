import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildCapiPayload, capiEnabled } from "./meta-capi";

describe("buildCapiPayload", () => {
  const p = buildCapiPayload({ name: "Lead", eventId: "lead_u1", email: "  Asha@Example.COM ", fbp: "fb.1.1.2", fbc: "fb.1.1.abc", ip: "1.2.3.4", userAgent: "UA", sourceUrl: "https://x.in/start", time: 1700000000 });
  const d = p.data[0];
  it("sends the hash of the lower-cased, trimmed email and never the email itself", () => {
    expect(d.user_data.em).toEqual([createHash("sha256").update("asha@example.com").digest("hex")]);
    expect(JSON.stringify(p)).not.toContain("asha@example.com");
    expect(JSON.stringify(p).toLowerCase()).not.toContain("example.com");
  });
  it("carries the event id (for de-duplication with the browser), the ad cookie and the website source", () => {
    expect(d.event_id).toBe("lead_u1");
    expect(d.user_data.fbc).toBe("fb.1.1.abc");
    expect(d.action_source).toBe("website");
    expect(d.event_time).toBe(1700000000);
  });
  it("adds the test code only when given", () => {
    expect("test_event_code" in p).toBe(false);
    expect(buildCapiPayload({ name: "Lead", eventId: "x" }, "TEST123").test_event_code).toBe("TEST123");
  });
});

describe("capiEnabled", () => {
  it("is off without an access token", () => {
    const keep = { ...process.env };
    delete process.env.META_CAPI_ACCESS_TOKEN;
    process.env.NEXT_PUBLIC_META_PIXEL_ID = "123";
    expect(capiEnabled()).toBe(false);
    process.env.META_CAPI_ACCESS_TOKEN = "tok";
    expect(capiEnabled()).toBe(true);
    process.env = keep;
  });
});

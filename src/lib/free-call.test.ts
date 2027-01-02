import { describe, expect, it } from "vitest";
import { CALL_TIMES, freeCallMessage, freeCallSchema, phoneFromMessage } from "@/lib/free-call";

const base = { name: "Asha", email: "a@x.in", phone: "+91 98765 43210", time: CALL_TIMES[0] };

describe("free call", () => {
  it("accepts a normal request and defaults the note", () => {
    expect(freeCallSchema.parse(base).about).toBe("");
  });
  it("rejects a short or lettered phone number", () => {
    expect(freeCallSchema.safeParse({ ...base, phone: "98765" }).success).toBe(false);
    expect(freeCallSchema.safeParse({ ...base, phone: "call me 9876543210" }).success).toBe(false);
  });
  it("puts the phone where the inbox can read it back", () => {
    const m = freeCallMessage({ phone: base.phone, time: base.time, about: "GIM call" });
    expect(phoneFromMessage(m)).toBe("+91 98765 43210");
    expect(m).toContain("About: GIM call");
  });
});

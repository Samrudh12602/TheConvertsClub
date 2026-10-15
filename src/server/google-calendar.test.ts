import { generateKeyPairSync, createVerify } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { eventIdFor, readServiceAccount, signAssertion, toGoogleEvent, upsertCalendarEvent } from "./google-calendar";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const sa = { client_email: "cal@proj.iam.gserviceaccount.com", private_key: pem };

afterEach(() => { vi.restoreAllMocks(); delete process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT; delete process.env.GOOGLE_CALENDAR_ID; });

describe("google calendar", () => {
  it("reads the key as JSON or base64", () => {
    const json = JSON.stringify(sa);
    expect(readServiceAccount(json)?.client_email).toBe(sa.client_email);
    expect(readServiceAccount(Buffer.from(json).toString("base64"))?.client_email).toBe(sa.client_email);
    expect(readServiceAccount("not a key")).toBeNull();
    expect(readServiceAccount("")).toBeNull();
  });
  it("makes valid, stable event ids", () => {
    expect(eventIdFor("guidance-o1")).toBe(eventIdFor("guidance-o1"));
    expect(eventIdFor("guidance-o1")).not.toBe(eventIdFor("guidance-o2"));
    expect(eventIdFor("guidance-o1")).toMatch(/^[a-v0-9]{5,1024}$/);
  });
  it("signs a verifiable RS256 assertion for the calendar scope", () => {
    const jwt = signAssertion(sa, new Date("2026-10-15T12:00:00Z"));
    const [h, c, s] = jwt.split(".");
    expect(createVerify("RSA-SHA256").update(`${h}.${c}`).verify(publicKey, Buffer.from(s, "base64url"))).toBe(true);
    const claims = JSON.parse(Buffer.from(c, "base64url").toString());
    expect(claims).toMatchObject({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/calendar.events" });
    expect(claims.exp - claims.iat).toBe(3600);
  });
  it("maps a call to a Google event", () => {
    const g = toGoogleEvent({ uid: "x", title: "Guidance call: Asha", startsAt: new Date("2026-10-17T10:30:00Z"), endsAt: new Date("2026-10-17T11:00:00Z"), location: "https://zoom.us/j/1", status: "TENTATIVE" });
    expect(g).toMatchObject({ summary: "Guidance call: Asha", location: "https://zoom.us/j/1", status: "tentative", start: { dateTime: "2026-10-17T10:30:00.000Z" } });
  });
  it("inserts, and updates when the event already exists", async () => {
    process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT = JSON.stringify(sa);
    process.env.GOOGLE_CALENDAR_ID = "owner@example.com";
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? "GET"} ${url.replace(/[a-v0-9]{43}$/, "<id>")}`);
      if (url.includes("oauth2")) return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
      if (init?.method === "POST") return new Response("{}", { status: 409 });
      return new Response("{}", { status: 200 });
    }));
    await upsertCalendarEvent({ uid: "guidance-o1", title: "t", startsAt: new Date(), endsAt: new Date() });
    expect(calls[1]).toMatch(/^POST https:\/\/www\.googleapis\.com\/calendar\/v3\/calendars\/owner%40example\.com\/events$/);
    expect(calls[2]).toMatch(/^PUT .*\/events\/<id>$/);
    vi.unstubAllGlobals();
  });
});

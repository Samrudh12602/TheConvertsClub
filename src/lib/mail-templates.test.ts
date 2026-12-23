import { describe, expect, it } from "vitest";
import { composeHtml, composeText, examFields, fillMergeFields, firstNameOf, senderFor } from "./mailbox";
import { buildMailTemplates, priceNote, type TemplatePrices } from "./mail-templates";
import type { CatalogProduct } from "./pricing";

const prices: TemplatePrices = {
  test: { now: "₹25", was: "₹50", seatsLeft: 7 },
  five: { now: "₹399", was: "₹499", seatsLeft: 20, paise: 39900 },
  ten: { now: "₹749", was: "₹899", seatsLeft: 1, paise: 74900 },
  upgrade: { now: "₹499", was: null, seatsLeft: null },
  cat: { now: "₹499", was: "₹749", seatsLeft: 7, paise: 49900 },
  xat: { now: "₹499", was: "₹999", seatsLeft: 3, paise: 49900 },
  triple: { now: "₹999", was: "₹1,799", seatsLeft: 10, paise: 99900 },
  snapXat: { now: "₹799", was: "₹1,799", seatsLeft: null, paise: 79900 },
};
const noEarlyBird: TemplatePrices = { test: { now: "₹50", was: null, seatsLeft: null }, five: { now: "₹499", was: null, seatsLeft: null }, ten: { now: "₹899", was: null, seatsLeft: null }, upgrade: { now: "₹499", was: null, seatsLeft: null } };

describe("mail templates", () => {
  const all = buildMailTemplates(prices);
  it("has the ready-made emails, each with a unique id", () => {
    const ids = all.map((t) => t.id);
    expect(ids).toEqual(["free-mock-invite", "free-mock-reminder", "free-mock-done", "early-bird", "xat-before", "after-cat", "bundle", "cart-nudge", "guidance-call", "interview-packs", "feedback-ask", "snap-launch", "mentor-invite", "pack-followup"]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("only uses senders and audiences the composer offers", () => {
    for (const t of all) {
      expect(senderFor(t.from)).not.toBeNull();
      expect(["SPECIFIC", "ALL_STUDENTS", "STUDENTS_NO_PURCHASE", "STUDENTS_NOT_STARTED", "STUDENTS_FREE_DONE", "ALL_MENTORS"]).toContain(t.audience);
    }
  });
  it("addresses each person by first name, and leaves no other placeholder behind", () => {
    for (const t of all) {
      expect(t.body).toContain("{{first_name}}");
      const left = (t.subject + t.body).replace(/\{\{(first_name|name|exam|exam_link)\}\}/g, "").match(/\{\{|\}\}|undefined|\$\{/);
      expect(left).toBeNull();
    }
  });
  it("renders every template to HTML with a button that goes to our own site", () => {
    for (const t of all) {
      const html = composeHtml(fillMergeFields(t.body, "Priya"), senderFor(t.from), "x.png");
      expect(html).toContain("Hi Priya");
      // The feedback question is a plain "just reply" email on purpose; every other template ends in a button.
      if (t.id !== "feedback-ask") expect(html).toMatch(/href="https:\/\/theconvertsclub\.in\/[^"]*"[^>]*border-radius:999px|border-radius:999px[^>]*>/);
      expect(html).not.toContain("{{");
    }
  });
  it("points the student mails at the mocks page and the mentor mail at the application", () => {
    const by = Object.fromEntries(all.map((t) => [t.id, t.body]));
    expect(by["snap-launch"]).toContain("https://theconvertsclub.in/mocks");
    expect(by["early-bird"]).toContain("https://theconvertsclub.in/packages");
    expect(by["free-mock-invite"]).toContain("{{exam_link}}");
    expect(by["mentor-invite"]).toContain("https://theconvertsclub.in/become-a-mentor");
  });
  it("uses the live prices", () => {
    const by = Object.fromEntries(all.map((t) => [t.id, t.body]));
    expect(by["snap-launch"]).toContain("Take the free SNAP test mock");
    expect(by["snap-launch"]).toContain("₹749");
    expect(by["early-bird"]).toContain("₹399");
    expect(by["pack-followup"]).toContain("₹749");
    expect(by["pack-followup"]).toContain("₹499");
    expect(by["free-mock-invite"]).toContain("₹399");
  });
  it("shows the real seats left in the early-bird mail, with the right plural", () => {
    const body = all.find((t) => t.id === "early-bird")!.body;
    expect(body).toContain("only 20 launch-price seats left");
    expect(body).toContain("only 1 launch-price seat left");
    expect(body).not.toContain("1 launch-price seats");
  });
  it("does not invent urgency when no early-bird seats are running", () => {
    const t = buildMailTemplates(noEarlyBird).find((x) => x.id === "early-bird")!;
    expect(t.body).not.toMatch(/seat/i);
    expect(t.subject).not.toMatch(/early/i);
    expect(t.body).toContain("₹899");
  });
  it("builds urgency from the fewest seats left, and never states a seat count when none is running", () => {
    const by = Object.fromEntries(all.map((t) => [t.id, t.body]));
    expect(by["early-bird"]).toContain("Only 1 seat is left");
    expect(by["xat-before"]).toContain("Only 1 seat is left");
    const calm = Object.fromEntries(buildMailTemplates(noEarlyBird).map((t) => [t.id, t.body]));
    for (const id of ["early-bird", "xat-before", "after-cat", "bundle", "cart-nudge", "free-mock-done"]) expect(calm[id]).not.toMatch(/seats? (is|are|left)|launch-price seat/i);
  });
  it("works out the bundle saving from the live prices", () => {
    const by = Object.fromEntries(all.map((t) => [t.id, t.body]));
    // CAT is closed for the season, so the bundle is SNAP + XAT: 749 (SNAP 10) + 499 (XAT) - 799 = 449
    expect(by["bundle"]).toContain("saves you ₹449");
    expect(by["after-cat"]).toContain("saves you ₹449");
    const none = buildMailTemplates(noEarlyBird).find((t) => t.id === "bundle")!.body;
    expect(none).not.toContain("saves you");
  });
  it("does not sell CAT while CAT is closed for the season", () => {
    expect(all.some((t) => t.id === "cat-before")).toBe(false);
    for (const t of all.filter((x) => x.id !== "after-cat")) expect(t.subject + t.body).not.toMatch(/CAT, 15|SNAP \+ CAT|CAT \+ XAT|all three exams|SNAP, CAT/i);
  });
  it("reads as written for each person once the merge fields are filled", () => {
    const invite = all.find((t) => t.id === "free-mock-invite")!;
    const sent = fillMergeFields(invite.subject + "\n" + invite.body, { first_name: "Priya", name: "Priya Nair", exam: "XAT", exam_link: "https://theconvertsclub.in/start?exam=xat" });
    expect(sent).toContain("Priya, take a full XAT mock free");
    expect(sent).toContain("[button: Start my free mock | https://theconvertsclub.in/start?exam=xat]");
    expect(sent).not.toContain("{{");
  });
  it("never promises admission or an outcome", () => {
    for (const t of all) expect(t.body.toLowerCase()).not.toMatch(/guarantee|promise|assured|100%/);
  });
  it("has a readable plain-text version", () => {
    for (const t of all) {
      const text = composeText(fillMergeFields(t.body, "Priya"), null);
      expect(text).not.toMatch(/\[button:|\*\*|^#/m);
    }
  });
});

describe("merge fields", () => {
  it("fills the full name, their exam and the free-mock link, with sensible fallbacks", () => {
    const text = "{{first_name}} | {{name}} | {{exam}} | {{ exam_link }}";
    expect(fillMergeFields(text, { first_name: "Priya", name: "Priya Nair", exam: "CAT", exam_link: "https://theconvertsclub.in/start?exam=cat" })).toBe("Priya | Priya Nair | CAT | https://theconvertsclub.in/start?exam=cat");
    expect(fillMergeFields(text, undefined)).toBe("there | there | MBA entrance | https://theconvertsclub.in/start");
    expect(fillMergeFields(text, { first_name: "Ankit" })).toBe("Ankit | Ankit | MBA entrance | https://theconvertsclub.in/start");
  });
  it("names the exam from a student's profile", () => {
    expect(examFields(["CAT"])).toEqual({ exam: "CAT", exam_link: "https://theconvertsclub.in/start?exam=cat" });
    expect(examFields(["xat", "snap"])).toEqual({ exam: "SNAP and XAT", exam_link: "https://theconvertsclub.in/start" });
    expect(examFields(["SNAP", "CAT", "XAT"])?.exam).toBe("SNAP, CAT and XAT");
    expect(examFields(["Other"])).toBeNull();
    expect(examFields([])).toBeNull();
    expect(examFields(null)).toBeNull();
  });
  it("fills the first name, or 'there' when unknown", () => {
    expect(fillMergeFields("Hi {{first_name}}, hi {{ first_name }}", "Ankit")).toBe("Hi Ankit, hi Ankit");
    expect(fillMergeFields("Hi {{first_name}}", undefined)).toBe("Hi there");
    expect(fillMergeFields("Hi {{first_name}}", "  ")).toBe("Hi there");
  });
  it("takes the first word of a name and drops a demo tag", () => {
    expect(firstNameOf("Priya Nair")).toBe("Priya");
    expect(firstNameOf("Priya Nair (demo)")).toBe("Priya");
    expect(firstNameOf(null)).toBe("");
  });
});

describe("priceNote", () => {
  const product = { pricePaise: 89900, mrpPaise: null, earlyBird: { pricePaise: 74900, limit: 15, seatsLeft: 3 } } as unknown as CatalogProduct;
  it("shows the early-bird price with the normal price as 'was' and the seats left", () => {
    expect(priceNote(product)).toEqual({ now: "₹749", was: "₹899", seatsLeft: 3, paise: 74900 });
  });
  it("has no seats left once the early-bird seats are gone", () => {
    const sold = { ...product, earlyBird: { pricePaise: 74900, limit: 15, seatsLeft: 0 } } as unknown as CatalogProduct;
    expect(priceNote(sold)).toEqual({ now: "₹899", was: null, seatsLeft: null, paise: 89900 });
  });
  it("is null for a product that does not exist", () => expect(priceNote(null)).toBeNull());
});

describe("sender choices", () => {
  it("sends the promotional templates under the brand, never the founder's personal address", () => {
    const by = Object.fromEntries(buildMailTemplates(prices).map((t) => [t.id, t.from]));
    expect(by["snap-launch"]).toBe("admin");
    expect(by["early-bird"]).toBe("admin");
    expect(by["pack-followup"]).toBe("support");
  });
});

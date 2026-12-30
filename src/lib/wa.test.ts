import { expect, it } from "vitest";
import { waNumber } from "./wa";

it("adds the Indian code to ten digits and rejects junk", () => {
  expect(waNumber("098765 43210")).toBe("919876543210");
  expect(waNumber("+91 98765-43210")).toBe("919876543210");
  expect(waNumber("123")).toBeNull();
  expect(waNumber(null)).toBeNull();
});

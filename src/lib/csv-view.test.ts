import { expect, it } from "vitest";
import { toCsv } from "./csv-view";

it("quotes cells and defuses formulas", () => {
  expect(toCsv([["Name", 'Say "hi"'], ["=HYPERLINK(1)", "a\nb"]])).toBe('"Name","Say ""hi"""\r\n"\'=HYPERLINK(1)","a b"');
});

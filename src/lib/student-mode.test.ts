import { describe, expect, it } from "vitest";
import { isStudentModePath, parseModeCookie } from "./student-mode";

describe("student mode", () => {
  it("reads the persona and stage from the cookie", () => {
    expect(parseModeCookie("cmv5hc9vg000006jxv7c3ql6k.mocks")).toEqual({ personaId: "cmv5hc9vg000006jxv7c3ql6k", stage: "mocks" });
  });
  it("rejects anything malformed or with an unknown stage", () => {
    for (const v of [undefined, "", "abc", "abc.mocks", "cmv5hc9vg000006jxv7c3ql6k.vip", "../etc.mocks", "cmv5hc9vg000006jxv7c3ql6k."]) expect(parseModeCookie(v)).toBeNull();
  });
  it("applies only on the student portal's own routes", () => {
    for (const p of ["/student", "/student/mocks", "/exam/snap-1", "/checkout", "/api/mock-images/abc"]) expect(isStudentModePath(p)).toBe(true);
    for (const p of ["/admin", "/admin/students", "/mentor", "/studentx", "/api/admin/export", "/"]) expect(isStudentModePath(p)).toBe(false);
  });
});

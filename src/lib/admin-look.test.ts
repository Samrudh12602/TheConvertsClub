import { describe, expect, it } from "vitest";
import { DEFAULT_LOOK, WIDGETS, parseLayout, parseLook, presetLayout, serializeLayout, serializeLook } from "./admin-look";

describe("admin look", () => {
  it("round-trips and ignores junk", () => {
    const look = { ...DEFAULT_LOOK, accent: "blue" as const, nav: "rail" as const, pins: ["/admin/students"] };
    expect(parseLook(serializeLook(look))).toEqual(look);
    expect(parseLook("accent:neon|density:compact|pins:<script>")).toEqual({ ...DEFAULT_LOOK, density: "compact" });
    expect(parseLook(undefined)).toEqual(DEFAULT_LOOK);
  });

  it("keeps the saved dashboard order and adds widgets it has not seen", () => {
    const saved = parseLayout("notes.w,-hero.h,unknown.h,notes.h");
    expect(saved.slice(0, 2)).toEqual([{ id: "notes", wide: true, shown: true }, { id: "hero", wide: false, shown: false }]);
    expect(saved).toHaveLength(WIDGETS.length);
    expect(parseLayout(serializeLayout(saved))).toEqual(saved);
    expect(presetLayout("today").filter((w) => w.shown).map((w) => w.id)).toEqual(["todo", "today", "running", "messages", "notes"]);
  });
});

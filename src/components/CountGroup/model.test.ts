import { describe, expect, it } from "vitest";
import { groupTitle, showsGroup, toggleOpen } from "./model";

describe("toggleOpen", () => {
  it("law: involution — toggling twice is the identity", () => {
    for (const open of [true, false]) {
      expect(toggleOpen(toggleOpen(open))).toBe(open);
    }
  });

  it("law: never a fixed point — the next state always differs", () => {
    for (const open of [true, false]) {
      expect(toggleOpen(open)).not.toBe(open);
    }
  });
});

describe("showsGroup", () => {
  it("law: a group shows exactly when it has something to count", () => {
    expect(showsGroup(0)).toBe(false);
    expect(showsGroup(1)).toBe(true);
    expect(showsGroup(12)).toBe(true);
  });

  it("treats a negative or non-finite count as empty", () => {
    expect(showsGroup(-1)).toBe(false);
    expect(showsGroup(Number.NaN)).toBe(false);
  });
});

describe("groupTitle", () => {
  it("is the label with the count in parentheses, the HUD's 'Done (N)'", () => {
    expect(groupTitle("Done", 3)).toBe("Done (3)");
    expect(groupTitle("Done", 0)).toBe("Done (0)");
  });

  it("law: the title changes with the count and keeps the label", () => {
    expect(groupTitle("Done", 2)).not.toBe(groupTitle("Done", 3));
    expect(groupTitle("Done", 3).startsWith("Done")).toBe(true);
  });
});

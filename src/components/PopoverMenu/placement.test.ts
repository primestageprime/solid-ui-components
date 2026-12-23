import { describe, expect, it } from "vitest";
import { type MenuPlacementInput, placeMenu } from "./placement";

const at = (top: number, over: Partial<MenuPlacementInput> = {}) =>
  placeMenu({
    trigger: { top, bottom: top + 26, left: 300, right: 338 },
    menu: { width: 160, height: 200 },
    viewport: { width: 390, height: 844 },
    align: "right",
    ...over,
  });

describe("placeMenu", () => {
  it("opens under the trigger, at its edge, when the menu fits there", () => {
    expect(at(100)).toEqual({ side: "below", top: 130, right: 52 });
    expect(at(100, { align: "left", viewport: { width: 1280, height: 844 } })).toEqual({ side: "below", top: 130, left: 300 });
  });

  it("stays below when it fits to the last pixel", () => {
    expect(at(844 - 26 - 4 - 200).side).toBe("below");
    expect(at(844 - 26 - 4 - 199).side).toBe("above");
  });

  it("opens upward when there is no room below and more above", () => {
    expect(at(780)).toEqual({ side: "above", bottom: 68, right: 52 });
  });

  it("takes the larger side and scrolls when neither side fits", () => {
    const menu = { width: 160, height: 900 };
    expect(at(600, { menu })).toEqual({ side: "above", bottom: 248, right: 52, maxHeight: 592 });
    expect(at(200, { menu })).toEqual({ side: "below", top: 230, right: 52, maxHeight: 610 });
  });

  it("stays inside the viewport sideways", () => {
    expect(at(100, { align: "left" })).toMatchObject({ left: 226 });
    const trigger = { top: 100, bottom: 126, left: 10, right: 48 };
    expect(at(100, { trigger })).toMatchObject({ right: 226 });
  });

  it("keeps a menu wider than the viewport at the margin", () => {
    expect(at(100, { align: "left", menu: { width: 500, height: 200 } })).toMatchObject({ left: 4 });
  });
});

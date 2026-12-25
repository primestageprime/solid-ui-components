// Where a keep-clear popover stands. Boxes are {x, y, w, h} in the host's pixels.
import { describe, expect, it } from "vitest";
import {
  overlapOf,
  placePopover,
  spotsOf,
  type KeepClearRect,
} from "./placement";

// A 600 x 300 chart box; a 190 x 100 popover; the pointer on a bar at x = 300.
const box = { bw: 600, bh: 300 };
const tip = { tw: 190, th: 100 };
const ask = { bx: 300, py: 150, ...tip, ...box, top: -200, bottom: 700 };

describe("overlapOf", () => {
  it("the shared area of two rects, zero when they only touch", () => {
    expect(
      overlapOf({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }),
    ).toBe(25);
    expect(
      overlapOf({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }),
    ).toBe(0);
  });
});

describe("spotsOf", () => {
  it("offers spots right and left of the bar inside the box, then one above and one below it", () => {
    const spots = spotsOf(ask);
    const inside = spots.filter((s) => !s.outside);
    expect(
      inside.every(
        (s) => s.x >= 4 && s.x + s.w <= 596 && s.y >= 4 && s.y + s.h <= 296,
      ),
    ).toBe(true);
    expect(new Set(inside.map((s) => s.x))).toEqual(
      new Set([314, 96, 370, 40]),
    );
    expect(spots.filter((s) => s.outside).map((s) => s.y)).toEqual([-106, 306]);
  });
  it("drops an outside spot that would leave the screen", () => {
    expect(
      spotsOf({ ...ask, top: -50 })
        .filter((s) => s.outside)
        .map((s) => s.y),
    ).toEqual([306]);
    expect(
      spotsOf({ ...ask, top: -50, bottom: 350 }).filter((s) => s.outside),
    ).toEqual([]);
  });
});

describe("placePopover", () => {
  it("nothing in the way: just right of the bar, level with the pointer", () => {
    expect(placePopover(ask, [])).toMatchObject({
      x: 314,
      y: 100,
      outside: false,
      clear: true,
    });
  });
  it("a mark on the right sends it left", () => {
    const right: KeepClearRect = { x: 310, y: 0, w: 290, h: 300 };
    expect(placePopover(ask, [right])).toMatchObject({
      x: 96,
      y: 100,
      clear: true,
    });
  });
  it("slides up or down past a mark rather than covering it", () => {
    const band: KeepClearRect = { x: 0, y: 140, w: 600, h: 20 }; // an average line across the plot
    const spot = placePopover(ask, [band]);
    expect(spot?.clear).toBe(true);
    expect(overlapOf(spot as KeepClearRect, band)).toBe(0);
    expect(spot?.outside).toBe(false);
  });
  it("no clear spot inside: just above the plot", () => {
    const everything: KeepClearRect = { x: 0, y: 0, w: 600, h: 300 };
    expect(placePopover(ask, [everything])).toMatchObject({
      y: -106,
      outside: true,
      clear: true,
    });
  });
  it("no room above on screen: just below the plot", () => {
    const everything: KeepClearRect = { x: 0, y: 0, w: 600, h: 300 };
    expect(placePopover({ ...ask, top: -50 }, [everything])).toMatchObject({
      y: 306,
      outside: true,
      clear: true,
    });
  });
  it("no room above or below either: the inside spot that covers least", () => {
    const marks: KeepClearRect[] = [
      { x: 0, y: 0, w: 600, h: 150 },
      { x: 0, y: 150, w: 300, h: 150 },
      { x: 300, y: 200, w: 300, h: 2 },
    ];
    const spot = placePopover({ ...ask, top: -50, bottom: 350 }, marks);
    expect(spot).toMatchObject({
      outside: false,
      clear: false,
      x: 314,
      y: 156,
    });
  });
  it("an outside spot is centred on the bar and kept inside the box's width", () => {
    const everything: KeepClearRect = { x: 0, y: 0, w: 600, h: 300 };
    expect(placePopover({ ...ask, bx: 20 }, [everything])?.x).toBe(4);
    expect(placePopover({ ...ask, bx: 590 }, [everything])?.x).toBe(406);
  });
  it("a box too small for any spot has none", () => {
    expect(
      placePopover({ ...ask, bw: 100, bh: 50, top: 0, bottom: 50 }, []),
    ).toBeNull();
  });
});

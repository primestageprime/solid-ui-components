// Snapping, hit-testing, click-versus-drag and the neighbour rule, as pure
// functions. A drag moves the pin it holds; it never adds one.
import { describe, expect, it } from "vitest";
import {
  DRAG_THRESHOLD,
  dragTargetOf,
  ghostMonthOf,
  intentOf,
  pinAtX,
  snapMonthOf,
  type Boundary,
  type Press,
} from "./pins";

// Month boundaries 100 px apart: Nov at 100, Dec at 200, ...
const months = [
  "2026-11",
  "2026-12",
  "2027-01",
  "2027-02",
  "2027-03",
  "2027-04",
];
const boundaries: Boundary[] = months.map((month, i) => ({
  month,
  x: 100 + i * 100,
}));
const at = (month: string): number =>
  boundaries.find((b) => b.month === month)?.x ?? Number.NaN;

describe("snapMonthOf", () => {
  it("snaps to the NEAREST month boundary, left or right of the pointer", () => {
    expect(snapMonthOf(210, boundaries)).toBe("2026-12");
    expect(snapMonthOf(249, boundaries)).toBe("2026-12");
    expect(snapMonthOf(251, boundaries)).toBe("2027-01");
    expect(snapMonthOf(299, boundaries)).toBe("2027-01");
  });
  it("past either end, the end boundary", () => {
    expect(snapMonthOf(-500, boundaries)).toBe("2026-11");
    expect(snapMonthOf(9_000, boundaries)).toBe("2027-04");
  });
  it("exactly between two, the earlier one; with no boundaries, nothing", () => {
    expect(snapMonthOf(250, boundaries)).toBe("2026-12");
    expect(snapMonthOf(250, [])).toBeNull();
  });
});

describe("pinAtX", () => {
  const pins = ["2026-12", "2027-02"];
  it("a pointer within the grab distance of a pin's line is on that pin", () => {
    expect(pinAtX(at("2026-12") + 5, pins, boundaries, 6)).toBe("2026-12");
    expect(pinAtX(at("2026-12") - 6, pins, boundaries, 6)).toBe("2026-12");
    expect(pinAtX(at("2027-02"), pins, boundaries, 6)).toBe("2027-02");
  });
  it("further away is empty plot, even on a month boundary with no pin", () => {
    expect(pinAtX(at("2026-12") + 7, pins, boundaries, 6)).toBeNull();
    expect(pinAtX(at("2027-01"), pins, boundaries, 6)).toBeNull();
  });
  it("between two close pins, the nearer one", () => {
    const close: Boundary[] = [
      { month: "a", x: 100 },
      { month: "b", x: 108 },
    ];
    expect(pinAtX(103, ["a", "b"], close, 6)).toBe("a");
    expect(pinAtX(105, ["a", "b"], close, 6)).toBe("b");
  });
  it("a finger gets a wider grab", () => {
    expect(pinAtX(at("2026-12") + 10, pins, boundaries, 12)).toBe("2026-12");
  });
});

describe("ghostMonthOf", () => {
  const pins = ["2026-12"];
  it("is the boundary a click would snap to", () => {
    expect(ghostMonthOf(330, pins, boundaries, 6)).toBe("2027-01");
    expect(ghostMonthOf(370, pins, boundaries, 6)).toBe("2027-02");
  });
  it("hides over an existing pin", () => {
    expect(ghostMonthOf(at("2026-12") + 3, pins, boundaries, 6)).toBeNull();
  });
  it("hides where the click would land on a month that already has a pin", () => {
    expect(ghostMonthOf(at("2026-12") + 30, pins, boundaries, 6)).toBeNull();
  });
  it("hides when the pointer is off the plot", () => {
    expect(ghostMonthOf(null, pins, boundaries, 6)).toBeNull();
  });
});

describe("intentOf: what a press means", () => {
  const empty: Press = { pin: null, x: 300, y: 50, touch: false, held: false };
  const onPin: Press = {
    pin: "2026-12",
    x: 200,
    y: 50,
    touch: false,
    held: false,
  };
  const near = { x: 302, y: 51 };
  const far = { x: 300 + DRAG_THRESHOLD + 1, y: 50 };

  it("a press that barely moves and releases is a click: it adds a pin on empty plot", () => {
    expect(intentOf(empty, near, true)).toEqual({ kind: "add" });
  });
  it("a click on a pin selects it and adds nothing", () => {
    expect(intentOf(onPin, { x: 201, y: 50 }, true)).toEqual({
      kind: "select",
      pin: "2026-12",
    });
  });
  it("still down and barely moved: not decided yet", () => {
    expect(intentOf(empty, near, false)).toEqual({ kind: "pending" });
    expect(intentOf(onPin, { x: 201, y: 50 }, false)).toEqual({
      kind: "pending",
    });
  });
  it("past the threshold on a pin it is a drag of that pin, down or released", () => {
    expect(intentOf(onPin, { x: 260, y: 50 }, false)).toEqual({
      kind: "drag",
      pin: "2026-12",
    });
    expect(intentOf(onPin, { x: 260, y: 50 }, true)).toEqual({
      kind: "drag",
      pin: "2026-12",
    });
  });
  it("A DRAG NEVER ADDS A PIN: a press on empty plot that moves is nothing, even on release", () => {
    expect(intentOf(empty, far, false)).toEqual({ kind: "none" });
    expect(intentOf(empty, far, true)).toEqual({ kind: "none" });
    expect(
      intentOf(empty, { x: 300, y: 50 + DRAG_THRESHOLD + 1 }, true),
    ).toEqual({ kind: "none" });
  });
  it("the threshold itself is still a click", () => {
    expect(intentOf(empty, { x: 300 + DRAG_THRESHOLD, y: 50 }, true)).toEqual({
      kind: "add",
    });
  });
  it("a finger drags a pin only after a long press; before that a moving finger is a scroll", () => {
    const finger: Press = { ...onPin, touch: true, held: false };
    expect(intentOf(finger, { x: 260, y: 50 }, false)).toEqual({
      kind: "none",
    });
    expect(
      intentOf({ ...finger, held: true }, { x: 260, y: 50 }, false),
    ).toEqual({ kind: "drag", pin: "2026-12" });
    // held and not moved: still waiting; released there, it selects
    expect(
      intentOf({ ...finger, held: true }, { x: 201, y: 50 }, false),
    ).toEqual({ kind: "pending" });
    expect(
      intentOf({ ...finger, held: true }, { x: 201, y: 50 }, true),
    ).toEqual({ kind: "select", pin: "2026-12" });
  });
  it("a finger's tap on empty plot still adds a pin; a moving finger on empty plot adds nothing", () => {
    expect(intentOf({ ...empty, touch: true }, near, true)).toEqual({
      kind: "add",
    });
    expect(intentOf({ ...empty, touch: true }, far, true)).toEqual({
      kind: "none",
    });
  });
});

describe("dragTargetOf: the neighbour rule", () => {
  const pins = ["2026-12", "2027-02", "2027-04"];
  it("a pin moves to the month the pointer snaps to while that month is free", () => {
    expect(dragTargetOf("2027-02", "2027-01", pins, months)).toBe("2027-01");
    expect(dragTargetOf("2027-02", "2027-03", pins, months)).toBe("2027-03");
    expect(dragTargetOf("2027-02", "2027-02", pins, months)).toBe("2027-02");
  });
  it("it never lands on a neighbour: it stops one month short", () => {
    expect(dragTargetOf("2027-02", "2026-12", pins, months)).toBe("2027-01");
    expect(dragTargetOf("2027-02", "2027-04", pins, months)).toBe("2027-03");
  });
  it("it never passes a neighbour, however far the pointer goes", () => {
    expect(dragTargetOf("2027-02", "2026-11", pins, months)).toBe("2027-01");
    expect(dragTargetOf("2026-12", "2027-04", pins, months)).toBe("2027-01");
    expect(dragTargetOf("2027-04", "2026-11", pins, months)).toBe("2027-03");
  });
  it("the first and last pins run to the chart's first and last months", () => {
    expect(dragTargetOf("2026-12", "2026-11", pins, months)).toBe("2026-11");
    expect(
      dragTargetOf(
        "2027-03",
        "2027-04",
        ["2026-12", "2027-02", "2027-03"],
        months,
      ),
    ).toBe("2027-04");
  });
  it("a pin boxed in by neighbours on both sides stays where it is", () => {
    expect(
      dragTargetOf(
        "2027-01",
        "2027-03",
        ["2026-12", "2027-01", "2027-02"],
        months,
      ),
    ).toBe("2027-01");
    expect(
      dragTargetOf(
        "2027-01",
        "2026-11",
        ["2026-12", "2027-01", "2027-02"],
        months,
      ),
    ).toBe("2027-01");
  });
  it("order never changes: after any drag the pins are still in the order they were", () => {
    for (const pin of pins) {
      for (const wanted of months) {
        const to = dragTargetOf(pin, wanted, pins, months);
        const after = pins.map((p) => (p === pin ? to : p));
        expect([...after].sort()).toEqual(after);
        expect(new Set(after).size).toBe(after.length);
      }
    }
  });
  it("a month the chart does not draw, or a pin that is not there, moves nothing", () => {
    expect(dragTargetOf("2027-02", "2031-01", pins, months)).toBe("2027-03");
    expect(dragTargetOf("2027-02", "1999-01", pins, months)).toBe("2027-01");
    expect(dragTargetOf("2027-09", "2027-01", pins, months)).toBe("2027-09");
  });
});

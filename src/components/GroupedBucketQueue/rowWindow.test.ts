import { describe, expect, it } from "vitest";
import {
  UNMEASURED,
  addReading,
  everyRow,
  intersect,
  windowRows,
  withOverscan,
  type WindowInput,
} from "./rowWindow";

const keys = (n: number) => Array.from({ length: n }, (_, i) => `r${i}`);
const input = (over: Partial<WindowInput> = {}): WindowInput => ({
  rowKeys: keys(100),
  heights: new Map(),
  estimate: 10,
  view: { top: 500, bottom: 530 },
  pinned: new Set(),
  ...over,
});
const total = (i: WindowInput) =>
  i.rowKeys.reduce((sum, k) => sum + (i.heights.get(k) ?? i.estimate), 0);
/** Drawn heights plus gaps: what the leaf's body measures. */
const drawnTotal = (i: WindowInput) => {
  return windowRows(i).reduce(
    (sum, r) =>
      sum +
      r.gapBefore +
      (i.heights.get(i.rowKeys[r.index]!) ?? i.estimate) +
      r.gapAfter,
    0,
  );
};
const indices = (i: WindowInput) => windowRows(i).map((r) => r.index);

describe("windowRows", () => {
  it("draws the first row and the rows that touch the view", () => {
    expect(windowRows(input())).toEqual([
      { index: 0, gapBefore: 0, gapAfter: 0 },
      { index: 50, gapBefore: 490, gapAfter: 0 },
      { index: 51, gapBefore: 0, gapAfter: 0 },
      { index: 52, gapBefore: 0, gapAfter: 470 },
    ]);
  });

  it("places the view by measured heights when they are known", () => {
    const heights = new Map([
      ["r0", 200],
      ["r1", 290],
    ]);
    // r2 ends at 500, so it does not reach into the view.
    expect(indices(input({ heights }))).toEqual([0, 3, 4, 5]);
  });

  it("draws a pinned row outside the view, with a gap on each side", () => {
    const rows = windowRows(input({ pinned: new Set(["r80"]) }));
    expect(rows.at(-1)).toEqual({ index: 80, gapBefore: 270, gapAfter: 190 });
  });

  it("keeps the full height for every view, so the scrollbar is right", () => {
    const heights = new Map(keys(40).map((k, i) => [k, 10 + (i % 7)]));
    for (const top of [-900, 0, 33, 500, 990, 5000]) {
      const i = input({
        heights,
        view: { top, bottom: top + 60 },
        pinned: new Set(["r3", "r97"]),
      });
      expect(drawnTotal(i)).toBeCloseTo(total(i));
    }
  });

  it("draws only the first row when the leaf is out of view or not measured", () => {
    expect(indices(input({ view: { top: 2000, bottom: 2100 } }))).toEqual([0]);
    expect(indices(input({ view: undefined }))).toEqual([0]);
  });

  it("has nothing to draw for no rows", () => {
    expect(windowRows(input({ rowKeys: [] }))).toEqual([]);
  });
});

it("everyRow draws every row with no gap", () => {
  expect(everyRow(["a", "b"])).toEqual([
    { index: 0, gapBefore: 0, gapAfter: 0 },
    { index: 1, gapBefore: 0, gapAfter: 0 },
  ]);
});

describe("spans", () => {
  it("intersect never returns a negative span", () => {
    expect(intersect({ top: 0, bottom: 10 }, { top: 5, bottom: 20 })).toEqual({
      top: 5,
      bottom: 10,
    });
    expect(intersect({ top: 0, bottom: 10 }, { top: 30, bottom: 40 })).toEqual({
      top: 30,
      bottom: 30,
    });
  });
  it("withOverscan adds one view above and below", () => {
    expect(withOverscan({ top: 100, bottom: 150 })).toEqual({
      top: 50,
      bottom: 200,
    });
  });
});

describe("addReading", () => {
  const reading = (heights: [string, number][], width = 300) => ({
    width,
    views: new Map([["leaf", { top: 0, bottom: 100 }]]),
    heights: new Map(heights),
  });

  it("returns the same object when nothing changed, which ends the measuring", () => {
    const first = addReading(
      UNMEASURED,
      reading([
        ["a", 30],
        ["b", 40],
      ]),
    );
    expect(addReading(first, reading([["a", 30.01]]))).toBe(first);
  });

  it("remembers rows that are no longer drawn, and estimates from the mean", () => {
    const first = addReading(UNMEASURED, reading([["a", 30]]));
    const next = addReading(first, reading([["b", 50]]));
    expect([...next.heights]).toEqual([
      ["a", 30],
      ["b", 50],
    ]);
    expect(next.estimate).toBe(40);
  });

  it("settles the estimate after 30 rows", () => {
    const first = addReading(UNMEASURED, reading(keys(30).map((k) => [k, 20])));
    expect(addReading(first, reading([["tall", 500]])).estimate).toBe(20);
  });

  it("forgets every height at a new width, or when all known rows changed", () => {
    const first = addReading(
      UNMEASURED,
      reading([
        ["a", 30],
        ["b", 30],
        ["c", 30],
      ]),
    );
    expect([...addReading(first, reading([["a", 30]], 200)).heights]).toEqual([
      ["a", 30],
    ]);
    expect(
      addReading(
        first,
        reading([
          ["a", 24],
          ["b", 24],
        ]),
      ),
    ).toMatchObject({ estimate: 24 });
    expect(
      addReading(
        first,
        reading([
          ["a", 60],
          ["b", 30],
        ]),
      ).heights.get("c"),
    ).toBe(30);
  });
});

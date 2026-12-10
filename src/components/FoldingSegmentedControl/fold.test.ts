import { describe, it, expect } from "vitest";
import { foldingForm, foldingRoom } from "./fold";

describe("foldingRoom", () => {
  it.each([
    // rowContentWidth, fixed siblings, gap, items, room
    [600, [40, 200], 8, 4, 600 - 240 - 24],
    [600, [], 8, 1, 600],
    [100, [80, 80], 8, 3, 0], // never below 0
    [500, [100], 0, 3, 400], // a growing sibling counts only in the gaps
  ])("row %i, fixed %j, gap %i, %i items → %i", (row, fixed, gap, n, room) => {
    expect(
      foldingRoom({
        rowContentWidth: row,
        fixedSiblingWidths: fixed,
        gapPx: gap,
        itemCount: n,
      }),
    ).toBe(room);
  });
});

describe("foldingForm", () => {
  it.each([
    [200, 300, "bar"],
    [200, 200, "bar"], // exactly fits
    [200, 199, "menu"],
    [200, 0, "menu"],
    [0, 300, null], // bar never measured
    [200, null, null], // row has no layout
  ] as const)("bar %s in room %s → %s", (barWidth, room, form) => {
    expect(foldingForm({ barWidth, room })).toBe(form);
  });
});

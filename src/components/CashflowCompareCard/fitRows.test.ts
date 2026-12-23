// @vitest-environment node
import { describe, expect, it } from "vitest";
import { type CardSizes, fitRows } from "./fitRows";
import type { HoverRow } from "./hoverRows";

const row = (
  id: string,
  balanceCents: number,
  more: Partial<HoverRow> = {},
): HoverRow => ({
  id,
  kind: "line",
  name: id,
  stroke: { stroke: "red", "stroke-width": "1", "stroke-dasharray": "none" },
  balanceCents,
  rangeCents: null,
  ...more,
});
const level = (id: string, cents: number) => row(id, cents, { kind: "level" });

// The day takes 10 and the frame 10. A row takes 20, "and N more" takes 10.
const SIZES: CardSizes = { framePx: 10, textPx: 10, rowPx: 20, gapPx: 0 };
const LINES = [9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => row(`l${n}`, n * 100));

/** The pointer is at `cents`, and a balance is drawn at its own cents. */
const fit = (rows: readonly HoverRow[], cents: number, heightPx: number) => {
  const { rows: shown, more } = fitRows(
    rows,
    (r) => Math.abs(r.balanceCents - cents),
    heightPx,
    SIZES,
  );
  return [...shown.map((r) => r.id), more];
};

describe("fitRows", () => {
  it("shows every row when they fit exactly, with nothing left out", () => {
    expect(fit(LINES.slice(0, 3), 900, 80)).toEqual(["l9", "l8", "l7", 0]);
    expect(fit(LINES.slice(0, 3), 900, 79)).toEqual(["l9", "l8", 1]);
  });

  it("keeps the line nearest the pointer and those next to it by balance", () => {
    expect(fit(LINES, 510, 90)).toEqual(["l6", "l5", "l4", 6]);
    expect(fit(LINES, 900, 90)).toEqual(["l9", "l8", "l7", 6]);
    expect(fit(LINES, 0, 90)).toEqual(["l3", "l2", "l1", 6]);
  });

  it("keeps the levels before the neighbours, each at its place", () => {
    const rows = [level("goal", 1000), ...LINES, level("floor", 50)];
    expect(fit(rows, 500, 110)).toEqual(["goal", "l6", "l5", "floor", 7]);
    expect(fit(rows, 500, 70)).toEqual(["goal", "l5", 9]);
  });

  it("keeps the nearest line even when nothing fits", () => {
    expect(fit(LINES, 700, 0)).toEqual(["l7", 8]);
  });

  it("counts the height of a range", () => {
    const ranged = row("l9", 900, { rangeCents: { low: 0, high: 1 } });
    const rows = [ranged, ...LINES.slice(1)];
    expect(fit(rows, 900, 80)).toEqual(["l9", "l8", 7]);
    expect(fit(rows, 900, 79)).toEqual(["l9", 8]);
  });

  it("never takes more height than it has, from one row of room up", () => {
    const rows = [level("goal", 1000), ...LINES, level("floor", 50)];
    for (let heightPx = 50; heightPx < 300; heightPx += 7)
      for (const cents of [0, 340, 900]) {
        const { rows: shown, more } = fitRows(
          rows,
          (r) => Math.abs(r.balanceCents - cents),
          heightPx,
          SIZES,
        );
        const used = 20 + shown.length * 20 + (more > 0 ? 10 : 0);
        expect(used).toBeLessThanOrEqual(heightPx);
        expect(shown.length + more).toBe(rows.length);
      }
  });

  it("has nothing to show for no rows, and only levels when no line has a balance", () => {
    expect(fit([], 0, 100)).toEqual([0]);
    expect(fit([level("goal", 1), level("floor", 0)], 0, 50)).toEqual(["goal", 1]);
  });
});

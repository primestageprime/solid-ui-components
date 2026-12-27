// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  LABEL_HEIGHT,
  type PlotBox,
  labelRows,
  placeCard,
  placeLabels,
} from "./placeReadout";
import type { LineExtent } from "./linesUnder";
import type { ReadoutLabel, Span } from "./readout";

const PLOT: PlotBox = {
  left: 50,
  right: 850,
  top: 0,
  bottom: 300,
  frameRight: 950,
};
const label = (at: ReadoutLabel["at"]): ReadoutLabel => ({
  at,
  before: "",
  amount: at,
  after: "",
  terse: "",
});
const ALL = [label("high"), label("low"), label("middle")];
const span = (
  x: number,
  top: number,
  bottom: number,
  more: Partial<Span> = {},
): Span => ({
  x,
  top,
  bottom,
  side: "left",
  labels: ALL,
  ...more,
});

describe("labelRows", () => {
  it("puts the labels past the ends and at the middle", () => {
    expect(labelRows(span(0, 100, 200), PLOT)).toEqual({
      high: 89,
      middle: 150,
      low: 211,
    });
  });
  it("moves a label into the plot when it has no room past the end", () => {
    expect(labelRows(span(0, 2, 298), PLOT)).toEqual({
      high: 8,
      middle: 150,
      low: 292,
    });
  });
  it("keeps the three apart and in order wherever the line is, also where lines cross", () => {
    for (let top = 0; top <= 300; top += 5)
      for (let bottom = top; bottom <= 300; bottom += 5) {
        const { high, middle, low } = labelRows(span(0, top, bottom), PLOT);
        expect(middle - high).toBeGreaterThanOrEqual(LABEL_HEIGHT);
        expect(low - middle).toBeGreaterThanOrEqual(LABEL_HEIGHT);
        expect(high).toBeGreaterThanOrEqual(8);
        expect(low).toBeLessThanOrEqual(292);
      }
  });
});

describe("placeCard", () => {
  it("puts the card right and the labels left, and the other way with no room for the card", () => {
    expect(placeCard(400, 200, 150, PLOT)).toEqual({ left: 412, side: "left" });
    expect(placeCard(690, 280, 150, PLOT)).toEqual({
      left: 398,
      side: "right",
    });
  });
  it("puts both right near the y-axis, the labels first", () => {
    expect(placeCard(60, 200, 150, PLOT)).toEqual({
      left: 60 + 7 + 150 + 12,
      side: "right",
    });
  });
  it("keeps the card in the chart when nothing fits", () => {
    const narrow = { ...PLOT, right: 300, frameRight: 300 };
    const { left } = placeCard(150, 200, 180, narrow);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + 200).toBeLessThanOrEqual(300);
  });
});

describe("placeLabels", () => {
  const boxesOf = (
    spans: readonly Span[],
    width: number,
    plot = PLOT,
    around?: Parameters<typeof placeLabels>[3],
  ) =>
    placeLabels(
      spans,
      spans.map((s) => s.labels.map(() => width)),
      plot,
      around,
    ).map(({ left, y }) => ({
      left,
      right: left + width,
      top: y - LABEL_HEIGHT / 2,
      bottom: y + LABEL_HEIGHT / 2,
    }));
  type Placed = ReturnType<typeof boxesOf>[number];
  const cross = (a: Placed, b: Placed) =>
    a.left < b.right &&
    b.left < a.right &&
    a.top < b.bottom &&
    b.top < a.bottom;

  it("puts the labels of a line on its side, and on the other side with no room", () => {
    for (const box of boxesOf([span(400, 100, 200)], 150))
      expect(box.right).toBeLessThanOrEqual(405);
    for (const box of boxesOf([span(60, 100, 200)], 150))
      expect(box.left).toBeGreaterThanOrEqual(55);
  });

  it("keeps the labels of two lines apart in a narrow plot", () => {
    const narrow = { ...PLOT, right: 300, frameRight: 300 };
    const boxes = boxesOf(
      [span(300, 40, 200), span(62, 40, 200, { side: "right" })],
      160,
      narrow,
    );
    expect(boxes).toHaveLength(6);
    boxes.forEach((a, i) => {
      expect(a.left).toBeGreaterThanOrEqual(50);
      expect(a.right).toBeLessThanOrEqual(300);
      for (const b of boxes.slice(i + 1)) expect(cross(a, b)).toBe(false);
    });
  });

  it("moves a label out from under the card when there is a free place", () => {
    const card = { left: 300, top: 0, width: 200, height: 80 };
    const cardBox = { left: 300, right: 500, top: 0, bottom: 80 };
    for (const box of boxesOf([span(400, 60, 200)], 80, PLOT, { card }))
      expect(cross(box, cardBox)).toBe(false);
  });
});

describe("labels and the lines of the chart", () => {
  const MIDDLE = [label("middle")];
  /** The middle of the one label, wanted at 150. */
  const yWith = (
    lines: readonly LineExtent[],
    last?: number,
  ): number | undefined =>
    placeLabels([span(400, 100, 200, { labels: MIDDLE })], [[80]], PLOT, {
      lines: () => lines,
      before:
        last === undefined ? [] : [{ label: MIDDLE[0], left: 0, y: last }],
    })[0]?.y;
  const from = (top: number, bottom: number, selected = true): LineExtent => ({
    top,
    bottom,
    selected,
  });

  it("stays where it wants to be with no line there", () => {
    expect(yWith([from(20, 60)])).toBe(150);
  });
  it("goes to the nearest free place, up or down", () => {
    expect(yWith([from(145, 190)])).toBe(134);
    expect(yWith([from(110, 155)])).toBe(166);
  });
  it("goes above the highest line or below the lowest when all between is full", () => {
    expect(yWith([from(60, 160), from(150, 280)])).toBe(50);
  });
  it("covers a grey line before a selected one, and a selected one last", () => {
    expect(yWith([from(0, 300, false), from(140, 160)])).toBe(130);
    expect(yWith([from(0, 300)])).toBe(150);
  });
  it("does not jump from where it was while that place is free", () => {
    const between = [from(90, 180)];
    expect(yWith(between)).toBe(190);
    expect(yWith(between, 80)).toBe(80);
  });
  it("goes back by a short step a day when nothing is in the way", () => {
    const next = yWith([], 40) ?? 0;
    expect(next).toBeGreaterThan(40);
    expect(next).toBeLessThan(150);
    expect(yWith([], 130)).toBe(150);
  });
  it("jumps when no place near there is free", () => {
    expect(yWith([from(60, 180)], 80)).toBe(50);
    expect(yWith([from(0, 180)], 80)).toBe(190);
  });
});

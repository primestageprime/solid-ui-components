import { expect, it } from "vitest";
import {
  CHART,
  type LetterChartPoint,
  arcPath,
  balanceLine,
  endLabelAt,
  floorLabelAt,
  lowLabelAt,
  ringArcs,
  ringRoom,
} from "./geometry";
import { textWidth } from "./textWidth";

it("draws one arc per slice with a value, in M and C commands only", () => {
  const arcs = ringArcs([500, 0, 300, 200]);
  expect(arcs.map((a) => a.slice)).toEqual([0, 2, 3]);
  for (const a of arcs) expect(a.d).toMatch(/^M[-\d. ]+( C[-\d. ]+)+$/);
  // Half a turn is two quarter-turn curves.
  expect(arcPath(75, 75, 57, 0, Math.PI).match(/C/g)).toHaveLength(2);
  expect(ringArcs([0, 0])).toEqual([]);
});

it("puts the low dot on the line and the floor under it", () => {
  const points = Array.from(
    { length: 366 },
    (_, i): LetterChartPoint => [`d${i}`, 1000 + Math.abs(100 - i) * 10],
  );
  const line = balanceLine(points, 0, "d100");
  const r = (n: number) => Math.round(n * 100) / 100;
  expect(line.d).toContain(`L${r(line.low.x)} ${r(line.low.y)}`);
  expect(line.low.y).toBeLessThan(line.floorY);
  expect(line.last.x).toBe(line.plotRight);
  expect(line.d).toMatch(/^M[-\d. ]+( L[-\d. ]+)+$/);
});

it("draws a value under the floor below the floor rule, inside the chart", () => {
  const line = balanceLine(
    [
      ["a", 500],
      ["b", -900],
      ["c", 2000],
    ],
    0,
    "b",
  );
  expect(line.low.y).toBeGreaterThan(line.floorY);
  expect(line.low.y).toBeLessThanOrEqual(76);
});

const drawn = (
  values: readonly number[],
  floor: number,
  labels: { low: string; end: string; floor: string },
) => {
  const points = values.map((v, i): LetterChartPoint => [`d${i}`, v]);
  const lowAt = values.indexOf(Math.min(...values));
  const line = balanceLine(points, floor, `d${lowAt}`, [
    labels.end,
    labels.floor,
  ]);
  const wide = (words: string) => textWidth(words, 12);
  const low = lowLabelAt(line, labels.low);
  const end = endLabelAt(line);
  const rule = floorLabelAt(line);
  return {
    line,
    low: { ...low, right: low.x + textWidth(labels.low, 12, "strong"), bottom: low.y + 14 },
    end: { ...end, right: end.x + wide(labels.end), bottom: end.y + 14 },
    rule: { ...rule, right: rule.x + wide(labels.floor), bottom: rule.y + 14 },
  };
};
const wave = (n: number, mid: number, swing: number): readonly number[] =>
  Array.from({ length: n }, (_, i) => mid + swing * Math.sin(i / 9) - i / 50);
const LABELS = { low: "Low $3,358", end: "$66,172", floor: "$0 floor" };
const LONG = {
  low: "Low -$1,117,121,700",
  end: "-$1,366,407,700",
  floor: "$1,250,000,000 floor",
};

it("keeps the line at its full width while the labels are short", () => {
  expect(drawn(wave(366, 50, 20), 0, LABELS).line.plotRight).toBe(364);
});

it.each([
  ["above the floor", wave(366, 50, 20), 0],
  ["on the floor", [20, 0, 30], 0],
  ["just under the floor", [20, -0.1, 30], 0],
  ["on both sides of the floor", wave(366, 5, 40), 0],
  ["under the floor to the end", wave(366, 30, 20), 1000],
  ["just over the floor, then far under", [0.1, -90, 0.2], 0],
  ["lowest on the last day", [30, 20, -10], 0],
])("keeps every label in the chart and off the marks: %s", (_, values, floor) => {
  for (const labels of [LABELS, LONG]) {
    const { line, low, end, rule } = drawn(values, floor, labels);
    // The low label: under the lowest point of the line, off its dot and the rule.
    expect(low.y).toBeGreaterThanOrEqual(line.low.y + 4);
    expect(low.y >= line.floorY || low.bottom <= line.floorY).toBe(true);
    expect(low.x).toBeGreaterThanOrEqual(0);
    expect(low.right).toBeLessThanOrEqual(line.plotRight + 0.01);
    expect(low.bottom).toBeLessThanOrEqual(CHART.height + 2);
    // The other two: right of the line, inside the chart, apart.
    for (const at of [end, rule]) {
      expect(at.x).toBeGreaterThan(line.plotRight + 4);
      expect(at.right).toBeLessThanOrEqual(CHART.width + 0.5);
      expect(at.y).toBeGreaterThanOrEqual(-2);
      expect(at.bottom).toBeLessThanOrEqual(CHART.height);
    }
    expect(end.bottom <= rule.y || rule.bottom <= end.y).toBe(true);
  }
});

it("states the room for the total inside the ring's band", () => {
  // The corners of a text of that width, 13 px over the middle, are in the hole.
  const hole = ((58 - 7) / 150) * 108;
  expect(Math.hypot(ringRoom(108, 14) / 2, 13)).toBeLessThan(hole);
  expect(ringRoom(108, 9)).toBeGreaterThan(ringRoom(108, 14));
});

import { expect, it } from "vitest";
import {
  type BalanceLine,
  type LetterChartPoint,
  arcPath,
  balanceLine,
  endLabelAt,
  lowLabelAt,
  ringArcs,
} from "./geometry";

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

it("keeps the labels off the line and the floor rule", () => {
  const at = (lowY: number): BalanceLine => ({
    d: "",
    plotRight: 364,
    floorY: 60,
    low: { x: 100, y: lowY },
    last: { x: 364, y: 10 },
  });
  expect(lowLabelAt(at(20)).y).toBe(26);
  // No room between the dot and the rule: under the rule.
  expect(lowLabelAt(at(50)).y).toBe(63);
  expect(endLabelAt(at(20), "$66,172")).toEqual({ x: 372, y: 3 });
  // Too long for the room right of the line: above its end.
  expect(endLabelAt(at(20), "$1,066,172")).toEqual({
    x: 0,
    y: 0,
    width: 420,
  });
});

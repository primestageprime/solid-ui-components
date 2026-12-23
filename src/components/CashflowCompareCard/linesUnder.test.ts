// @vitest-environment node
import { expect, it } from "vitest";
import { linesUnder } from "./linesUnder";

const SCALE = { days: 5, xOf: (day: number) => 100 + day * 10 };
const under = (ys: readonly (number | null)[], left: number, right: number) =>
  linesUnder([{ y: (day) => ys[day] ?? null, selected: true }], SCALE)(
    left,
    right,
  ).map(({ top, bottom }) => [top, bottom]);

it("gives the highest and the lowest place of a line between two days", () => {
  expect(under([50, 20, 80, 40, 40], 110, 130)).toEqual([[20, 80]]);
});
it("cuts the line at the two ends, between days too", () => {
  expect(under([50, 20, 80, 40, 40], 115, 118)).toEqual([[50, 68]]);
});
it("leaves out a line with no balance there, and counts one that starts there", () => {
  expect(under([null, null, null, 40, 60], 100, 120)).toEqual([]);
  expect(under([null, null, null, 40, 60], 100, 140)).toEqual([[40, 60]]);
});
it("gives nothing past the last day or before the first", () => {
  expect(under([50, 50, 50, 50, 50], 141, 200)).toEqual([]);
  expect(under([50, 50, 50, 50, 50], 0, 99)).toEqual([]);
});

// linesUnder — how high and how low each drawn line goes between two places on the
// x-axis, so that a label there can keep off it. Pure.
import { flatMap, map } from "../../fn";
import type { LineY } from "./dayMarks";

/** A line of the chart, at the chart's scale. */
export interface LaidLine {
  readonly y: LineY;
  /** A label covers another line, such as a grey one, before a selected one. */
  readonly selected: boolean;
}

/** What a line covers from top to bottom between two places. */
export interface LineExtent {
  readonly top: number;
  readonly bottom: number;
  readonly selected: boolean;
}

export type LinesUnder = (left: number, right: number) => readonly LineExtent[];

export const linesUnder =
  (
    lines: readonly LaidLine[],
    { days, xOf }: { readonly days: number; readonly xOf: (day: number) => number },
  ): LinesUnder =>
  (left, right) => {
    const pitch = days > 1 ? xOf(1) - xOf(0) : 1;
    const held = (day: number) => Math.min(Math.max(day, 0), days - 1);
    const [from, to] = [
      held((left - xOf(0)) / pitch),
      held((right - xOf(0)) / pitch),
    ];
    // Past the end of the lines.
    if (xOf(to) < left || xOf(from) > right) return [];
    const whole = Array.from(
      { length: Math.max(0, Math.floor(to) - Math.ceil(from) + 1) },
      (_, i) => Math.ceil(from) + i,
    );
    const at = [from, ...whole, to];
    return flatMap(({ y, selected }: LaidLine) => {
      const heights = flatMap((day: number) => {
        const [a, b] = [y(Math.floor(day)), y(Math.ceil(day))];
        return a === null || b === null
          ? []
          : [a + (b - a) * (day - Math.floor(day))];
      }, at);
      return heights.length === 0
        ? []
        : [
            {
              top: Math.min(...heights),
              bottom: Math.max(...heights),
              selected,
            },
          ];
    }, lines);
  };

/** The same lines, all as one kind. */
export const laidAs = (
  selected: boolean,
  lines: readonly LineY[],
): readonly LaidLine[] => map((y: LineY) => ({ y, selected }), lines);

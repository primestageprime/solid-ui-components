// dayMarks — an upright line with a name on a day of the chart, such as "Today",
// and where its name goes. Pure: the caller measures the names.
import { find, findIndex, flatMap, map, some } from "../../fn";
import type { Cell } from "../DateAxis";
import { type Box, LABEL_HEIGHT, type PlotBox } from "./placeReadout";

export interface DayMark {
  /** The day, in UTC as the chart's days are. One that is not on the chart is
   *  not drawn. */
  readonly date: Date;
  /** Its name, at the top of its line. */
  readonly label: string;
}

/** A mark at the chart's scale. */
export interface PlacedMark {
  readonly label: string;
  readonly x: number;
  /** The side of the line that the name is on. */
  readonly side: "left" | "right";
  /** Where the name is. */
  readonly box: Box;
}

/** The y of one line of the chart on each day, or null for none. */
export type LineY = (day: number) => number | null;

export interface MarkScale {
  readonly plot: PlotBox;
  readonly days: number;
  readonly xOf: (day: number) => number;
}

/** From a mark's line to its name. `ReadoutMarks.css` states the same. */
export const MARK_GAP = 5;
/** The least distance from a name to a line of the chart. */
const CLEAR = 3;
/** How far a name goes down for each try. */
const STEP = 4;

/** Whether the line from `a` to `b` comes into the box. */
const crosses = (
  box: Box,
  a: { readonly x: number; readonly y: number },
  b: { readonly x: number; readonly y: number },
): boolean => {
  const [left, right] = [box.left - CLEAR, box.left + box.width + CLEAR];
  const [from, to] = [Math.max(a.x, left), Math.min(b.x, right)];
  if (from > to) return false;
  const yAt = (x: number) =>
    b.x === a.x ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  const [y0, y1] = [yAt(from), yAt(to)];
  return (
    Math.min(y0, y1) <= box.top + box.height + CLEAR &&
    Math.max(y0, y1) >= box.top - CLEAR
  );
};

/** The days whose stretch of line can come into the box. */
const daysNear = (box: Box, { days, xOf }: MarkScale): readonly number[] => {
  const pitch = days > 1 ? xOf(1) - xOf(0) : 1;
  const first = Math.max(
    0,
    Math.floor((box.left - CLEAR - xOf(0)) / pitch),
  );
  const last = Math.min(
    days - 2,
    Math.ceil((box.left + box.width + CLEAR - xOf(0)) / pitch),
  );
  return Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, i) => first + i,
  );
};

const meetsLine =
  (box: Box, scale: MarkScale) =>
  (line: LineY): boolean =>
    some((day: number) => {
      const [y0, y1] = [line(day), line(day + 1)];
      return (
        y0 !== null &&
        y1 !== null &&
        crosses(
          box,
          { x: scale.xOf(day), y: y0 },
          { x: scale.xOf(day + 1), y: y1 },
        )
      );
    }, daysNear(box, scale));

export const boxesMeet = (a: Box, b: Box): boolean =>
  a.left < b.left + b.width &&
  b.left < a.left + a.width &&
  a.top < b.top + b.height &&
  b.top < a.top + a.height;

/**
 * Each mark on its day, with its name at the top of the plot, right of its line
 * or left of it. A name goes down where a line of the chart, another mark or
 * another name is in its way, at most to the middle of the plot. With no free
 * place it stays at the top.
 */
export const placeMarks = (
  marks: readonly DayMark[],
  cells: readonly Cell[],
  widthOf: (label: string) => number,
  lines: readonly LineY[],
  scale: MarkScale,
): readonly PlacedMark[] => {
  const { plot, xOf } = scale;
  const onChart = flatMap((mark: DayMark) => {
    const at = mark.date.getTime();
    const day = findIndex(
      ({ start, end }: Cell) => start.getTime() <= at && at < end.getTime(),
      cells,
    );
    return day < 0 ? [] : [{ label: mark.label, x: xOf(day) }];
  }, marks);
  const rows = Array.from(
    {
      length: Math.max(
        1,
        Math.floor(((plot.bottom - plot.top) / 2 - LABEL_HEIGHT) / STEP),
      ),
    },
    (_, i) => plot.top + i * STEP,
  );
  const placed: PlacedMark[] = [];
  for (const { label, x } of onChart) {
    const width = widthOf(label);
    const at = (side: PlacedMark["side"], top: number): PlacedMark => ({
      label,
      x,
      side,
      box: {
        left: side === "right" ? x + MARK_GAP : x - MARK_GAP - width,
        top,
        width,
        height: LABEL_HEIGHT,
      },
    });
    const first = x + MARK_GAP + width <= plot.right ? "right" : "left";
    const sides = [first, first === "right" ? "left" : "right"] as const;
    const isFree = ({ box }: PlacedMark): boolean =>
      box.left >= plot.left &&
      box.left + box.width <= plot.right &&
      !some((other: PlacedMark) => boxesMeet(box, other.box), placed) &&
      !some(
        (other: { readonly x: number }) =>
          other.x > box.left - CLEAR && other.x < box.left + box.width + CLEAR,
        onChart,
      ) &&
      !some(meetsLine(box, scale), lines);
    const choices = flatMap(
      (top: number) => map((side: PlacedMark["side"]) => at(side, top), sides),
      rows,
    );
    placed.push(find(isFree, choices) ?? at(first, plot.top));
  }
  return placed;
};

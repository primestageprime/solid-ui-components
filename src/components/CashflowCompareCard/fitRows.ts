// fitRows — which rows the hover card shows when it has no room for all of
// them. Pure: the card measures its parts and passes their heights.
import { filter } from "../../fn";
import { sortBy } from "../../fn/sortBy";
import type { HoverRow } from "./hoverRows";

/** The heights of the card's parts, in px. */
export interface CardSizes {
  /** The card's border and padding, top and bottom together. */
  readonly framePx: number;
  /** A line of small text: the day, a range, or "and N more". */
  readonly textPx: number;
  /** A row without its range. */
  readonly rowPx: number;
  /** The space between two parts. */
  readonly gapPx: number;
}

export interface FittedRows {
  /** The rows to show, in the order they were given. */
  readonly rows: readonly HoverRow[];
  /** How many rows are left out. */
  readonly more: number;
}

const heightOf =
  ({ rowPx, textPx, gapPx }: CardSizes) =>
  (row: HoverRow): number =>
    gapPx + rowPx + (row.rangeCents === null ? 0 : textPx);

/** The line at the least distance, the first of two alike. Null when no line has a row. */
const nearestLine = (
  lines: readonly HoverRow[],
  distanceOf: (row: HoverRow) => number,
): HoverRow | null => sortBy(distanceOf, lines)[0] ?? null;

/** Each row that still fits, taken in order. It stops at the first that does
 *  not, so no line is left out between two that are shown. */
const takeWhileFits = (
  rows: readonly HoverRow[],
  roomPx: number,
  height: (row: HoverRow) => number,
): readonly HoverRow[] => {
  const [first, ...rest] = rows;
  if (first === undefined || height(first) > roomPx) return [];
  return [first, ...takeWhileFits(rest, roomPx - height(first), height)];
};

/**
 * All the rows when they fit in `heightPx`. When they do not, one line of text
 * says how many are left out, and the room goes to:
 *  1. the line nearest the pointer, always;
 *  2. the levels;
 *  3. the lines next to the nearest one by balance, the closest first.
 */
export const fitRows = (
  rows: readonly HoverRow[],
  distanceOf: (row: HoverRow) => number,
  heightPx: number,
  sizes: CardSizes,
): FittedRows => {
  const height = heightOf(sizes);
  const roomPx = heightPx - sizes.framePx - sizes.textPx;
  if (takeWhileFits(rows, roomPx, height).length === rows.length)
    return { rows, more: 0 };

  const lines = filter((row: HoverRow) => row.kind === "line", rows);
  const levels = filter((row: HoverRow) => row.kind === "level", rows);
  const nearest = nearestLine(lines, distanceOf);
  const at = nearest === null ? 0 : lines.indexOf(nearest);
  const neighbours = sortBy(
    (row: HoverRow) => Math.abs(lines.indexOf(row) - at),
    lines,
  );
  const first = nearest === null ? [] : [nearest];
  const wanted = [
    ...levels,
    ...filter((row: HoverRow) => row !== nearest, neighbours),
  ];
  const left =
    roomPx -
    sizes.gapPx -
    sizes.textPx -
    (nearest === null ? 0 : height(nearest));
  const taken = takeWhileFits(wanted, left, height);
  const shown = new Set<HoverRow>([...first, ...taken]);
  return {
    rows: filter((row: HoverRow) => shown.has(row), rows),
    more: rows.length - shown.size,
  };
};

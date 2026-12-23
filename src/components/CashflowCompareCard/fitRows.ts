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
 * says how many are left out. The row nearest the pointer always stays, and the
 * room that is left goes to the rows next to it, the closest first.
 */
export const fitRows = (
  rows: readonly HoverRow[],
  distanceOf: (row: HoverRow) => number,
  heightPx: number,
  sizes: CardSizes,
): FittedRows => {
  const height = heightOf(sizes);
  const roomPx = heightPx - sizes.framePx - sizes.textPx;
  const [nearest] = sortBy(distanceOf, rows);
  if (
    nearest === undefined ||
    takeWhileFits(rows, roomPx, height).length === rows.length
  )
    return { rows, more: 0 };

  const at = rows.indexOf(nearest);
  const [, ...neighbours] = sortBy(
    (row: HoverRow) => Math.abs(rows.indexOf(row) - at),
    rows,
  );
  const left = roomPx - sizes.gapPx - sizes.textPx - height(nearest);
  const shown = new Set<HoverRow>([
    nearest,
    ...takeWhileFits(neighbours, left, height),
  ]);
  return {
    rows: filter((row: HoverRow) => shown.has(row), rows),
    more: rows.length - shown.size,
  };
};

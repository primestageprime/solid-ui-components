// hoverRows — what the hover card says about one day. Pure: it reads the
// selected lines that the chart draws, and nothing else.
import { filter, map } from "../../fn";
import { sortBy } from "../../fn/sortBy";
import { type LineStroke, toneStrokeOf } from "../CashflowScrubChart/lineTone";
import {
  type CentsRange,
  type DrawnLine,
  balanceOn,
  rangeOn,
} from "./comparedLines";

/** One selected line on the hovered day. */
export interface HoverRow {
  readonly id: string;
  readonly name: string;
  /** The stroke that the chart draws it with. */
  readonly stroke: LineStroke;
  readonly balanceCents: number;
  /** Its range, or null when the chart draws none on this day. */
  readonly rangeCents: CentsRange | null;
}

const lineRow =
  (day: number) =>
  (drawn: DrawnLine): HoverRow | null => {
    const { line, tone } = drawn;
    const balanceCents = balanceOn(line, day);
    return balanceCents === null
      ? null
      : {
          id: line.id,
          name: line.name,
          stroke: toneStrokeOf(tone, line.color),
          balanceCents,
          rangeCents: rangeOn(drawn, day),
        };
  };

const rowsOf = (
  lines: readonly DrawnLine[],
  day: number,
): readonly HoverRow[] =>
  filter((row): row is HoverRow => row !== null, map(lineRow(day), lines));

const mostCashFirst = (rows: readonly HoverRow[]): readonly HoverRow[] =>
  sortBy((row: HoverRow) => -row.balanceCents, rows);

/** A row for each selected line that has a balance on `day`. Three or more are
 *  in order of balance, the highest first. A pair keeps the order it has: the
 *  solid line, then the dashed one. */
export const hoverRows = (
  selected: readonly DrawnLine[],
  day: number,
): readonly HoverRow[] => {
  const rows = rowsOf(selected, day);
  return selected.length > 2 ? mostCashFirst(rows) : rows;
};

/** The baseline's row, or null when it is selected or has no balance on `day`. */
export const baselineRow = (
  baseline: DrawnLine | null,
  day: number,
): HoverRow | null => (baseline === null ? null : lineRow(day)(baseline));

/** A row for every line that is drawn but the baseline: the selected ones as in
 *  `hoverRows`, then the others, the highest balance first. */
export const panelRows = (
  drawn: {
    readonly selected: readonly DrawnLine[];
    readonly unselected: readonly DrawnLine[];
  },
  day: number,
): readonly HoverRow[] => [
  ...hoverRows(drawn.selected, day),
  ...mostCashFirst(rowsOf(drawn.unselected, day)),
];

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

/** A row for each selected line that has a balance on `day`. Three or more are
 *  in order of balance, the highest first. A pair keeps the order it has: the
 *  solid line, then the dashed one. */
export const hoverRows = (
  selected: readonly DrawnLine[],
  day: number,
): readonly HoverRow[] => {
  const rows = filter(
    (row): row is HoverRow => row !== null,
    map(lineRow(day), selected),
  );
  return selected.length > 2
    ? sortBy((row: HoverRow) => -row.balanceCents, rows)
    : rows;
};

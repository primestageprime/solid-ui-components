// hoverRows — what the hover card says about one day. Pure: it reads the lines
// and the levels that the chart draws, and nothing else.
import { filter, map } from "../../fn";
import { type LineStroke, toneStrokeOf } from "../CashflowScrubChart/lineTone";
import { type DrawnLine, balanceOn } from "./comparedLines";
import type { CashLevel } from "./levels";

/** One line or level on the hovered day. */
export interface HoverRow {
  readonly id: string;
  readonly name: string;
  /** The stroke that the chart draws it with. */
  readonly stroke: LineStroke;
  readonly balanceCents: number;
}

const lineRow =
  (day: number) =>
  ({ line, tone }: DrawnLine): HoverRow | null => {
    const balanceCents = balanceOn(line, day);
    return balanceCents === null
      ? null
      : {
          id: line.id,
          name: line.name,
          stroke: toneStrokeOf(tone, line.color),
          balanceCents,
        };
  };

const levelRow = (level: CashLevel): HoverRow => ({
  id: `level:${level.tone}`,
  name: level.name,
  stroke: toneStrokeOf(level.tone),
  balanceCents: level.cents,
});

/** A row for each line that has a balance on `day`, then one for each level. */
export const hoverRows = (
  lines: readonly DrawnLine[],
  levels: readonly CashLevel[],
  day: number,
): readonly HoverRow[] => [
  ...filter(
    (row): row is HoverRow => row !== null,
    map(lineRow(day), lines),
  ),
  ...map(levelRow, levels),
];

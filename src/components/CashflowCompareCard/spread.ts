// spread — how far apart the lines behind the selection are on each day, for the
// shade behind them. Pure, in whole cents.
import { flatMap } from "../../fn";
import { type CentsRange, type DrawnLine, balanceOn } from "./comparedLines";

/** The lowest and the highest of `lines` on each day, or undefined for fewer
 *  than two lines. A day on which fewer than two have a balance has none. */
export const spreadOf = (
  lines: readonly DrawnLine[],
): ((day: number) => CentsRange | null) | undefined =>
  lines.length < 2
    ? undefined
    : (day) => {
        const cents = flatMap(({ line }: DrawnLine) => {
          const own = balanceOn(line, day);
          return own === null ? [] : [own];
        }, lines);
        return cents.length < 2
          ? null
          : { low: Math.min(...cents), high: Math.max(...cents) };
      };

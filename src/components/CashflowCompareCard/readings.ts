// readings — what the chart says about one day, and about all its days. Pure,
// in whole cents. A level (the cash floor, the goal, the starting balance) is
// not a scenario, so it is never the highest or the lowest.
import { flatMap } from "../../fn";
import {
  type ComparedLines,
  type ForecastLine,
  balanceOn,
} from "./comparedLines";

/** One scenario's balance. */
export interface Point {
  readonly name: string;
  readonly cents: number;
}
/** One scenario's balance on a day of the chart. */
export interface DatedPoint extends Point {
  readonly day: number;
}
/** The highest and the lowest of some points. The first wins when two are
 *  equal. With one point, both are that point. */
export interface Ends<P extends Point = Point> {
  readonly high: P;
  readonly low: P;
}

/** What is read on one day.
 *  - `range`: the highest and the lowest of the lines that are compared.
 *  - `place`: the selected line, among the others when there are any.
 *  - `gap`: the two that are compared. */
export type DayReading =
  | ({ readonly kind: "range" } & Ends)
  | {
      readonly kind: "place";
      readonly own: Point;
      readonly others: Ends | null;
    }
  | ({ readonly kind: "gap" } & Ends);

export const endsOf = <P extends Point>(
  points: readonly P[],
): Ends<P> | null => {
  const [first, ...rest] = points;
  if (first === undefined) return null;
  let [high, low] = [first, first];
  for (const point of rest) {
    if (point.cents > high.cents) high = point;
    if (point.cents < low.cents) low = point;
  }
  return { high, low };
};

const pointsOn = (
  lines: readonly ForecastLine[],
  day: number,
): readonly Point[] =>
  flatMap((line: ForecastLine) => {
    const cents = balanceOn(line, day);
    return cents === null ? [] : [{ name: line.name, cents }];
  }, lines);

/** The reading on `day`, or null when a line that it needs has no balance. */
export const dayReading = (
  shown: ComparedLines,
  day: number,
): DayReading | null => {
  switch (shown.kind) {
    case "none":
    case "all":
    case "many": {
      const ends = endsOf(pointsOn(shown.lines, day));
      return ends && { kind: "range", ...ends };
    }
    case "one": {
      const [own] = pointsOn([shown.line], day);
      return own === undefined
        ? null
        : { kind: "place", own, others: endsOf(pointsOn(shown.others, day)) };
    }
    case "pair": {
      const points = pointsOn([shown.primary, shown.secondary], day);
      const ends = points.length === 2 ? endsOf(points) : null;
      return ends && { kind: "gap", ...ends };
    }
  }
};

/** The reading under the pointer. Where only one of a pair has a balance there is
 *  no gap to read, so that one is read alone. */
export const hoveredReading = (
  shown: ComparedLines,
  day: number,
): DayReading | null => {
  const reading = dayReading(shown, day);
  if (reading !== null || shown.kind !== "pair") return reading;
  const [own] = pointsOn([shown.primary, shown.secondary], day);
  return own === undefined ? null : { kind: "place", own, others: null };
};

/** The highest and the lowest point of all the days, where a set of lines is
 *  compared. Null for one line and for a pair. */
export const wholeRange = (shown: ComparedLines): Ends<DatedPoint> | null => {
  switch (shown.kind) {
    case "one":
    case "pair":
      return null;
    case "none":
    case "all":
    case "many":
      return endsOf(
        flatMap(
          (line: ForecastLine) =>
            flatMap(
              (cents: number | null, day: number) =>
                cents === null ? [] : [{ name: line.name, cents, day }],
              line.balancesCents,
            ),
          shown.lines,
        ),
      );
  }
};

/** The last day before `days` that has a reading, or null when none has. */
export const lastReadDay = (
  shown: ComparedLines,
  days: number,
): number | null => {
  for (let day = days - 1; day >= 0; day -= 1)
    if (dayReading(shown, day) !== null) return day;
  return null;
};

// comparedLines — which line leads, which lines are beside it, and where the
// gap is shaded, from what the reader has chosen. Pure: the card draws it.
import { join, map } from "../../fn";
import type { CashflowBalanceSeries } from "../CashflowScrubChart";

/** The low (P10) and the high (P90) of one day, in whole cents. */
export interface CentsRange {
  readonly low: number;
  readonly high: number;
}

/** One forecast's line. */
export interface ForecastLine {
  readonly id: string;
  readonly name: string;
  /** Its balance on each day of the chart, in whole cents. A line with fewer
   *  balances than days stops at its last one. */
  readonly balancesCents: readonly number[];
  /** Its range on each day of the chart, `null` for a day without one. Drawn
   *  only when the line leads (`one`). */
  readonly rangeCents?: readonly (CentsRange | null)[];
  /** Its own colour (any CSS colour). Without one the theme's colour is used. */
  readonly color?: string;
}

/** What the chart shows.
 *  - `all`: every line alike.
 *  - `one`: a line that leads, solid, with its range when it has one. The
 *    others are dashed behind it, and no gap is shaded.
 *  - `pair`: the secondary, solid, against the primary, dashed, with the gap shaded: solid
 *    green where the secondary has more cash, striped red where it has less. */
export type ComparedLines =
  | {
      readonly kind: "all";
      readonly lines: readonly [ForecastLine, ...ForecastLine[]];
    }
  | {
      readonly kind: "one";
      readonly line: ForecastLine;
      readonly others: readonly ForecastLine[];
    }
  | {
      readonly kind: "pair";
      readonly primary: ForecastLine;
      readonly secondary: ForecastLine;
    };

/** A line and how the chart draws it. The chart and the hover card both read
 *  this one record, so a row can't disagree with its line. */
export interface DrawnLine {
  readonly line: ForecastLine;
  readonly tone: "focus" | "context";
  /** Whether its range is drawn, on the days that have one. */
  readonly withRange: boolean;
}

/** The chart's own line, and the lines beside it. */
export interface DrawnComparison {
  /** What is compared, for the card's title. */
  readonly subject: string;
  readonly main: DrawnLine;
  readonly beside: readonly CashflowBalanceSeries[];
  /** Every line on the chart, the one that leads first. */
  readonly lines: readonly DrawnLine[];
  /** Changes when other lines are on the chart, and not when their data does. */
  readonly key: string;
}

/** Its balance on day `i`, or null when it has none. */
export const balanceOn = (line: ForecastLine, i: number): number | null =>
  line.balancesCents[i] ?? null;

/** The range that the chart draws for a line on day `i`, or null. A day with no
 *  balance has none. */
export const rangeOn = (
  { line, withRange }: DrawnLine,
  i: number,
): CentsRange | null =>
  withRange && balanceOn(line, i) !== null
    ? (line.rangeCents?.[i] ?? null)
    : null;

const drawnAs =
  (tone: DrawnLine["tone"]) =>
  (line: ForecastLine): DrawnLine => ({ line, tone, withRange: false });

const seriesOf = ({ line, tone }: DrawnLine): CashflowBalanceSeries => ({
  id: line.id,
  label: line.name,
  labelPlacement: "right",
  tone,
  color: line.color,
  balanceCents: (_, i) => balanceOn(line, i),
});

/** The two edges of a line's range, with the band between them. */
const rangeSeries = (drawn: DrawnLine): readonly CashflowBalanceSeries[] => {
  if (!drawn.withRange || drawn.line.rangeCents === undefined) return [];
  const { id, color } = drawn.line;
  const low = (_: unknown, i: number) => rangeOn(drawn, i)?.low ?? null;
  const high = (_: unknown, i: number) => rangeOn(drawn, i)?.high ?? null;
  // `one` leads with the chart's own line, so the range is part of that line.
  const partOf = "primary";
  return [
    { id: `${id}:low`, partOf, tone: "edge", color, balanceCents: low },
    {
      id: `${id}:high`,
      partOf,
      tone: "edge",
      color,
      balanceCents: high,
      fill: { tone: "focus", baseline: low },
    },
  ];
};

const keyOf = (kind: string, lines: readonly ForecastLine[]): string =>
  join("|", [kind, ...map((line: ForecastLine) => line.id, lines)]);

export const drawComparison = (shown: ComparedLines): DrawnComparison => {
  switch (shown.kind) {
    case "all": {
      const [first, ...rest] = shown.lines;
      const main = drawnAs("focus")(first);
      const others = map(drawnAs("focus"), rest);
      return {
        subject: "All pinned",
        main,
        beside: map(seriesOf, others),
        lines: [main, ...others],
        key: keyOf("all", shown.lines),
      };
    }
    case "one": {
      const main: DrawnLine = {
        line: shown.line,
        tone: "focus",
        withRange: true,
      };
      const others = map(drawnAs("context"), shown.others);
      return {
        subject: shown.line.name,
        main,
        beside: [...rangeSeries(main), ...map(seriesOf, others)],
        lines: [main, ...others],
        key: keyOf("one", [shown.line, ...shown.others]),
      };
    }
    case "pair": {
      // A band is green where its series is above the chart's own line, so the
      // primary is that line and the secondary is the series.
      const main = drawnAs("context")(shown.primary);
      const lead = drawnAs("focus")(shown.secondary);
      return {
        subject: `${shown.secondary.name} against ${shown.primary.name}`,
        main,
        beside: [
          {
            ...seriesOf(lead),
            fill: {
              tone: "gap",
              baseline: (_, i) => balanceOn(shown.primary, i),
            },
          },
        ],
        lines: [lead, main],
        key: keyOf("pair", [shown.primary, shown.secondary]),
      };
    }
  }
};

// comparedLines — which line leads, which lines are beside it, and where the
// gap is shaded, from what the reader has chosen. Pure: the card draws it.
import { join, map } from "../../fn";
import type {
  CashflowBalanceSeries,
  CashflowLineTone,
} from "../CashflowScrubChart";

/** One forecast's line. */
export interface ForecastLine {
  readonly id: string;
  readonly name: string;
  /** Its balance on each day of the chart, in whole cents. A line with fewer
   *  balances than days stops at its last one. */
  readonly balancesCents: readonly number[];
}

/** What the chart shows.
 *  - `all`: every line alike.
 *  - `one`: a line that leads, and the others muted behind it.
 *  - `pair`: the secondary against the primary, with the gap shaded: solid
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

/** The chart's own line, and the lines beside it. */
export interface DrawnComparison {
  /** What is compared, for the card's title. */
  readonly subject: string;
  readonly main: ForecastLine;
  readonly mainTone: CashflowLineTone;
  readonly beside: CashflowBalanceSeries[];
  /** Changes when other lines are on the chart, and not when their data does. */
  readonly key: string;
}

/** Its balance on day `i`, or null when it has none. */
export const balanceOn = (line: ForecastLine, i: number): number | null =>
  line.balancesCents[i] ?? null;

const seriesOf =
  (tone: CashflowLineTone) =>
  (line: ForecastLine): CashflowBalanceSeries => ({
    id: line.id,
    label: line.name,
    labelPlacement: "right",
    tone,
    balanceCents: (_, i) => balanceOn(line, i),
  });

const keyOf = (kind: string, lines: readonly ForecastLine[]): string =>
  join("|", [kind, ...map((line: ForecastLine) => line.id, lines)]);

export const drawComparison = (shown: ComparedLines): DrawnComparison => {
  switch (shown.kind) {
    case "all": {
      const [main, ...rest] = shown.lines;
      return {
        subject: "All pinned",
        main,
        mainTone: "focus",
        beside: map(seriesOf("focus"), rest),
        key: keyOf("all", shown.lines),
      };
    }
    case "one":
      return {
        subject: shown.line.name,
        main: shown.line,
        mainTone: "focus",
        beside: map(seriesOf("context"), shown.others),
        key: keyOf("one", [shown.line, ...shown.others]),
      };
    case "pair":
      // A band is green where its series is above the chart's own line, so the
      // primary is that line and the secondary is the series.
      return {
        subject: `${shown.secondary.name} against ${shown.primary.name}`,
        main: shown.primary,
        mainTone: "context",
        beside: [
          {
            ...seriesOf("focus")(shown.secondary),
            fill: {
              tone: "gap",
              baseline: (_, i) => balanceOn(shown.primary, i),
            },
          },
        ],
        key: keyOf("pair", [shown.primary, shown.secondary]),
      };
  }
};

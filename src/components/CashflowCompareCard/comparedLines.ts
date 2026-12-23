// comparedLines — which line leads, which lines are beside it, and where the
// gap is shaded, from what the reader has chosen. Pure: the card draws it.
import { filter, find, join, map, some } from "../../fn";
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
  /** Its balance on each day of the chart, in whole cents. `null` is a day
   *  without one, such as each day before a forecast was made: the line is not
   *  drawn there, and no reading counts it. A line with fewer balances than days
   *  stops at its last one. */
  readonly balancesCents: readonly (number | null)[];
  /** Its range on each day of the chart, `null` for a day without one. Drawn
   *  only when the line leads (`one`). */
  readonly rangeCents?: readonly (CentsRange | null)[];
  /** Its own colour (any CSS colour). Without one the theme's colour is used. */
  readonly color?: string;
}

/** At least one line. */
export type SomeLines = readonly [ForecastLine, ...ForecastLine[]];
/** Three lines or more. */
export type ManyLines = readonly [
  ForecastLine,
  ForecastLine,
  ForecastLine,
  ...ForecastLine[],
];

/** What the chart shows. `compareSelected` makes it from the selected ids.
 *  - `none`: nothing is selected. Every line is grey.
 *  - `one`: the selected line, solid, with its range when it has one. The
 *    others are grey behind it.
 *  - `pair`: the secondary, solid, against the primary, dashed, with the gap
 *    shaded: solid green where the secondary has more cash, striped red where
 *    it has less. The others are not drawn.
 *  - `many`: the selected lines, each solid. The others are not drawn.
 *  - `all`: the older name of `none`, kept for its callers.
 *
 *  A selected line has its own colour. The others keep their names' room at the
 *  right edge, so a selection does not change the plot's width. */
export type ComparedLines =
  | { readonly kind: "none"; readonly lines: SomeLines }
  | {
      readonly kind: "one";
      readonly line: ForecastLine;
      readonly others: readonly ForecastLine[];
    }
  | {
      readonly kind: "pair";
      readonly primary: ForecastLine;
      readonly secondary: ForecastLine;
      readonly others?: readonly ForecastLine[];
    }
  | {
      readonly kind: "many";
      readonly lines: ManyLines;
      readonly others: readonly ForecastLine[];
    }
  /** @deprecated Pass `none`. */
  | { readonly kind: "all"; readonly lines: SomeLines };

/** A line and how the chart draws it. The chart and the hover card both read
 *  this one record, so a row can't disagree with its line. */
export interface DrawnLine {
  readonly line: ForecastLine;
  readonly tone: "focus" | "context" | "faint";
  /** Whether its range is drawn, on the days that have one. */
  readonly withRange: boolean;
  /** Its colour while the reader points at its name. Set for a grey line. */
  readonly litColor?: string;
}

/** The chart's own line, and the lines beside it. */
export interface DrawnComparison {
  /** What is compared, for the card's title. */
  readonly subject: string;
  readonly main: DrawnLine;
  readonly beside: readonly CashflowBalanceSeries[];
  /** The selected lines, in the order that the hover card lists them. */
  readonly selected: readonly DrawnLine[];
  /** The lines that are drawn and not selected. */
  readonly unselected: readonly DrawnLine[];
  /** The names of the lines that are not drawn. */
  readonly hiddenNames: readonly string[];
  /** Changes when other lines are on the chart, and not when their data does. */
  readonly key: string;
}

/** Its balance on day `i`, or null when it has none. */
export const balanceOn = (line: ForecastLine, i: number): number | null =>
  line.balancesCents[i] ?? null;

/** Every balance that it has. */
export const balancesOf = (line: ForecastLine): readonly number[] =>
  filter((cents): cents is number => cents !== null, line.balancesCents);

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

/** A line that is not selected: faint and grey, whatever its own colour is. It takes that
 *  colour while the reader points at its name. */
const greyLine = (line: ForecastLine): DrawnLine => ({
  ...drawnAs("faint")({ ...line, color: undefined }),
  litColor: line.color,
});

/** Whether a line has an edge around it: every selected line does. */
export const isOutlined = ({ tone }: Pick<DrawnLine, "tone">): boolean =>
  tone !== "faint";

const namesOf = (lines: readonly ForecastLine[]): readonly string[] =>
  map((line: ForecastLine) => line.name, lines);

const seriesOf = ({ line, tone, litColor }: DrawnLine): CashflowBalanceSeries => ({
  id: line.id,
  label: line.name,
  labelPlacement: "right",
  tone,
  color: line.color,
  litColor,
  outlined: isOutlined({ tone }),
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

/** The chart's own id for the scenario `id`, or null when it draws no line of
 *  that scenario. */
export const chartLineId = (
  { main, beside }: Pick<DrawnComparison, "main" | "beside">,
  id: string | null | undefined,
): string | null => {
  if (id === main.line.id) return "primary";
  return some((s: CashflowBalanceSeries) => s.id === id, beside)
    ? `series:${id}`
    : null;
};

/** The scenario whose line the chart calls `chartId`, or null for a level. */
export const scenarioOf = (
  { main, beside }: Pick<DrawnComparison, "main" | "beside">,
  chartId: string | null,
): string | null =>
  chartId === "primary"
    ? main.line.id
    : (find((s: CashflowBalanceSeries) => `series:${s.id}` === chartId, beside)
        ?.id ?? null);

export const drawComparison = (shown: ComparedLines): DrawnComparison => {
  switch (shown.kind) {
    case "none":
    case "all": {
      const [first, ...rest] = shown.lines;
      const count = shown.lines.length;
      return {
        subject: count === 1 ? first.name : `All ${count} scenarios`,
        main: greyLine(first),
        beside: map(seriesOf, map(greyLine, rest)),
        selected: [],
        unselected: map(greyLine, shown.lines),
        hiddenNames: [],
        key: keyOf("none", shown.lines),
      };
    }
    case "one": {
      const main: DrawnLine = {
        line: shown.line,
        tone: "focus",
        withRange: true,
      };
      return {
        subject: shown.line.name,
        main,
        beside: [
          ...rangeSeries(main),
          ...map(seriesOf, map(greyLine, shown.others)),
        ],
        selected: [main],
        unselected: map(greyLine, shown.others),
        hiddenNames: [],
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
        selected: [lead, main],
        unselected: [],
        hiddenNames: namesOf(shown.others ?? []),
        key: keyOf("pair", [shown.primary, shown.secondary]),
      };
    }
    case "many": {
      const [first, ...rest] = shown.lines;
      const main = drawnAs("focus")(first);
      const beside = map(drawnAs("focus"), rest);
      const count = shown.lines.length;
      return {
        subject: `${count} of ${count + shown.others.length} scenarios`,
        main,
        beside: map(seriesOf, beside),
        selected: [main, ...beside],
        unselected: [],
        hiddenNames: namesOf(shown.others),
        key: keyOf("many", shown.lines),
      };
    }
  }
};

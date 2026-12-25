// comparedLines — which line leads, which lines are beside it, and where the
// gap is shaded, from what the reader has chosen. Pure: the card draws it.
import { filter, find, join, map, some } from "../../fn";
import type { CashflowBalanceSeries } from "../CashflowScrubChart";

/** The low (P10) and the high (P90) of one day, in whole cents. */
export interface CentsRange {
  readonly low: number;
  readonly high: number;
}

/** Which scenario a line is of. */
export interface LineName {
  readonly id: string;
  readonly name: string;
  /** What is so for it now, such as "unsaved". The card's title gives it after
   *  the name, "Plan a (unsaved)". The name at the line's end does not, so a
   *  change of state keeps the plot's width. */
  readonly state?: string;
}

/** One forecast's line. */
export interface ForecastLine extends LineName {
  /** Its balance on each day of the chart, in whole cents. `null` is a day
   *  without one, such as each day before a forecast was made: the line is not
   *  drawn there, and no reading counts it. A line with fewer balances than days
   *  stops at its last one. */
  readonly balancesCents: readonly (number | null)[];
  /** Its range on each day of the chart, `null` for a day without one. Drawn
   *  only when the line leads (`one`), or when a `pair` asks for it. */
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
 *  - `pair`: the secondary, solid, against the primary, dashed (solid when one
 *    of the two is the baseline), with the gap shaded: solid green where the secondary has more cash, striped red where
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
      /** Draw the primary's range too, under the shaded gap, such as the range of
       *  a model beside what happened. Without it a pair has no range. */
      readonly range?: "primary";
      readonly others?: readonly ForecastLine[];
    }
  | {
      readonly kind: "many";
      readonly lines: ManyLines;
      readonly others: readonly ForecastLine[];
    }
  /** @deprecated Pass `none`. */
  | { readonly kind: "all"; readonly lines: SomeLines };

/** What the page gives the card: the lines, and the line that is always drawn. */
export type Charted =
  | {
      /** The lines, and which of them are selected. */
      readonly shown: ComparedLines;
      readonly baseline?: undefined;
      readonly awaited?: undefined;
    }
  | {
      /** The lines, and which of them are selected. Null when there is no line
       *  but the baseline. */
      readonly shown: ComparedLines | null;
      /** A line that is always drawn, whatever is selected, such as the
       *  Baseline. It is solid, in a look of its own, and it never counts as
       *  selected. When the reader selects it too, it is drawn once, as a
       *  selected line. It can be among the lines of `shown` or not. */
      readonly baseline: ForecastLine;
      readonly awaited?: undefined;
    }
  | {
      readonly shown: null;
      readonly baseline: ForecastLine;
      /** The selected scenario while its figures are not known yet. The title
       *  names it and its name keeps its room at the right edge, but no line is
       *  drawn, and with no pointer on the chart nothing is read. Give it as `shown`'s one line when the figures come: the plot
       *  and the y-axis stay in place. */
      readonly awaited: LineName;
    };

/** A line and how the chart draws it. The chart and the hover card both read
 *  this one record, so a row can't disagree with its line. */
export interface DrawnLine {
  readonly line: ForecastLine;
  readonly tone: "focus" | "context" | "faint" | "baseline";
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
  /** The lines that are drawn and not selected, without the baseline. */
  readonly unselected: readonly DrawnLine[];
  /** The line that is always drawn, or null when it is selected or not given. */
  readonly baseline: DrawnLine | null;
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

/** The line that is always drawn. Its look says which line it is, so it takes no
 *  colour of its own. */
const baselineLine = (line: ForecastLine): DrawnLine =>
  drawnAs("baseline")({ ...line, color: undefined });

/** Whether a line has an edge around it: every selected line does. */
export const isOutlined = ({ tone }: Pick<DrawnLine, "tone">): boolean =>
  tone === "focus" || tone === "context";

/** The lines that are drawn behind the selected ones, the baseline last. */
export const behindSelected = ({
  unselected,
  baseline,
}: Pick<DrawnComparison, "unselected" | "baseline">): readonly DrawnLine[] =>
  baseline === null ? unselected : [...unselected, baseline];

const without = (
  { id }: ForecastLine,
  lines: readonly ForecastLine[],
): readonly ForecastLine[] =>
  filter((line: ForecastLine) => line.id !== id, lines);

/** The lines that the readings and the shade are made from. With none or one
 *  selected, the baseline is one of the others. With more they read the selected
 *  lines only, so it is not there. */
export const comparedWith = (charted: Charted): ComparedLines => {
  if (charted.baseline === undefined) return charted.shown;
  const { shown, baseline } = charted;
  if (shown === null) return { kind: "none", lines: [baseline] };
  switch (shown.kind) {
    case "none":
    case "all":
      return { kind: "none", lines: [baseline, ...without(baseline, shown.lines)] };
    case "one": {
      const others = without(baseline, shown.others);
      return {
        ...shown,
        others:
          shown.line.id === baseline.id ? others : [...others, baseline],
      };
    }
    case "pair":
    case "many":
      return { ...shown, others: without(baseline, shown.others ?? []) };
  }
};

const isOneOf = (
  lines: readonly ForecastLine[],
  { id }: ForecastLine,
): boolean => some((line: ForecastLine) => line.id === id, lines);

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
  // The range is always of the chart's own line, so it is part of that line.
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

const keyOf = (kind: string, lines: readonly LineName[]): string =>
  join("|", [kind, ...map((line: LineName) => line.id, lines)]);

/** A scenario in the title: its name, and its state when it has one. */
const titleOf = ({ name, state }: LineName): string =>
  state === undefined ? name : `${name} (${state})`;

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

const subjectOfNone = (
  lines: SomeLines,
  baseline: ForecastLine | undefined,
): string => {
  const scenarios = baseline ? without(baseline, lines) : lines;
  const [only, ...more] = scenarios;
  if (only === undefined) return titleOf(lines[0]);
  if (more.length > 0) return `All ${scenarios.length} scenarios`;
  return baseline ? `${titleOf(only)} and ${titleOf(baseline)}` : titleOf(only);
};

/** How each line is drawn. `shown` is from `comparedWith`, with the same
 *  `baseline`. `awaited` is the scenario whose line is not known yet. */
export const drawComparison = (
  shown: ComparedLines,
  baseline?: ForecastLine,
  awaited?: LineName,
): DrawnComparison => {
  const isBaseline = ({ id }: ForecastLine) => id === baseline?.id;
  const behind = (line: ForecastLine): DrawnLine =>
    isBaseline(line) ? baselineLine(line) : greyLine(line);
  const scenariosOf = (lines: readonly ForecastLine[]) =>
    map(greyLine, filter((line: ForecastLine) => !isBaseline(line), lines));
  /** The baseline beside two or more selected lines. */
  const besideSelected = (selected: readonly ForecastLine[]) =>
    baseline === undefined || isOneOf(selected, baseline)
      ? null
      : baselineLine(baseline);
  const baselineAmong = (lines: readonly ForecastLine[]) => {
    const line = find(isBaseline, lines);
    return line === undefined ? null : baselineLine(line);
  };
  const seriesOfBaseline = (drawn: DrawnLine | null) =>
    drawn === null ? [] : [seriesOf(drawn)];
  const idsWith = (lines: readonly ForecastLine[], drawn: DrawnLine | null) =>
    drawn === null ? lines : [...lines, drawn.line];
  switch (shown.kind) {
    case "none":
    case "all": {
      const [first, ...rest] = shown.lines;
      return {
        subject: awaited
          ? titleOf(awaited)
          : subjectOfNone(shown.lines, baseline),
        // `comparedWith` puts the baseline first, so it is the chart's own line,
        // which is over the others.
        main: behind(first),
        beside: map(seriesOf, map(behind, rest)),
        selected: [],
        unselected: scenariosOf(shown.lines),
        baseline: baselineAmong(shown.lines),
        hiddenNames: awaited ? [awaited.name] : [],
        // The key that the awaited line has when it comes, so the y-axis stays.
        key: awaited
          ? keyOf("one", [awaited, ...shown.lines])
          : keyOf("none", shown.lines),
      };
    }
    case "one": {
      const main: DrawnLine = {
        line: shown.line,
        tone: "focus",
        withRange: true,
      };
      return {
        subject: titleOf(shown.line),
        main,
        beside: [
          ...rangeSeries(main),
          // The baseline is last, so it is over the grey ones.
          ...map(seriesOf, map(behind, shown.others)),
        ],
        selected: [main],
        unselected: scenariosOf(shown.others),
        baseline: baselineAmong(shown.others),
        hiddenNames: [],
        key: keyOf("one", [shown.line, ...shown.others]),
      };
    }
    case "pair": {
      // A band is green where its series is above the chart's own line, so the
      // primary is that line and the secondary is the series.
      // A dash is for a line that the reader compares with. The baseline is always
      // that, so a pair with it has none: both lines are solid.
      const hasBaseline = some(isBaseline, [shown.primary, shown.secondary]);
      const main: DrawnLine = {
        line: shown.primary,
        tone: hasBaseline ? "focus" : "context",
        withRange: shown.range === "primary",
      };
      const lead = drawnAs("focus")(shown.secondary);
      const always = besideSelected([shown.primary, shown.secondary]);
      return {
        subject: `${titleOf(shown.secondary)} against ${titleOf(shown.primary)}`,
        main,
        beside: [
          // First, so that the gap's shade is over the range.
          ...rangeSeries(main),
          ...seriesOfBaseline(always),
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
        baseline: always,
        hiddenNames: namesOf(shown.others ?? []),
        key: keyOf("pair", idsWith([shown.primary, shown.secondary], always)),
      };
    }
    case "many": {
      const [first, ...rest] = shown.lines;
      const main = drawnAs("focus")(first);
      const beside = map(drawnAs("focus"), rest);
      const always = besideSelected(shown.lines);
      const count = shown.lines.length;
      return {
        subject: `${count} of ${count + shown.others.length} scenarios`,
        main,
        beside: [...seriesOfBaseline(always), ...map(seriesOf, beside)],
        selected: [main, ...beside],
        unselected: [],
        baseline: always,
        hiddenNames: namesOf(shown.others),
        key: keyOf("many", idsWith(shown.lines, always)),
      };
    }
  }
};

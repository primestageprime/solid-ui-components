// readout — the marks and the words of a reading, at the chart's scale. Pure.
// `readings.ts` says what is read, `placeReadout.ts` where the labels go, and
// `ReadoutMarks` draws them.
import { filter, map } from "../../fn";
import { fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import type { LineNames } from "../CashflowScrubChart";
import type { ComparedLines } from "./comparedLines";
import {
  type DatedPoint,
  type DayReading,
  type Ends,
  type Point,
  dayReading,
  hoveredReading,
  lastReadDay,
} from "./readings";

/** The words beside a vertical line. The amount is bold. */
export interface ReadoutLabel {
  /** The end of the line it belongs to, or its middle. */
  readonly at: "high" | "middle" | "low";
  readonly before: string;
  readonly amount: string;
  readonly after: string;
  /** `after` where the names of the scenarios have no room. */
  readonly terse: string;
}

/** A vertical line between two balances, with its labels. */
export interface Span {
  readonly x: number;
  readonly top: number;
  readonly bottom: number;
  /** The side its labels go to when both sides have room. */
  readonly side: "left" | "right";
  readonly labels: readonly ReadoutLabel[];
}
/** A horizontal line from the y-axis to a point. */
export interface Rule {
  readonly toX: number;
  readonly y: number;
}
/** A value on an axis. `at` is px along that axis. */
export interface AxisChip {
  readonly at: number;
  readonly text: string;
}

export interface Readout {
  readonly spans: readonly Span[];
  readonly dots: readonly { readonly x: number; readonly y: number }[];
  /** Dotted, to the highest and the lowest point of all the days. */
  readonly levels: readonly Rule[];
  /** From the lower end of the day's line down to its chip. None at rest. */
  readonly drop: { readonly x: number; readonly fromY: number } | null;
  /** The selected line's amount on the hovered day, and the day. None at rest. */
  readonly amount: (AxisChip & { readonly rule: Rule }) | null;
  readonly day: AxisChip | null;
}

/** The chart's scale: px from its top left corner. */
export interface ReadoutScale {
  readonly plotLeft: number;
  readonly plotRight: number;
  readonly xOf: (day: number) => number;
  readonly yOf: (cents: number) => number;
}

/** How far the line for all the days stands from the y-axis, in px. */
const WHOLE_RANGE_INSET = 12;

/** An amount with its sign: "+$1,200". */
export const fmtSignedDollars = (cents: number): string =>
  `${cents < 0 ? "" : "+"}${fmtBalanceDollars(cents)}`;

const labelOf = (
  at: ReadoutLabel["at"],
  amount: string,
  after: string,
  terse: string,
  before = "",
): ReadoutLabel => ({ at, before, amount, after, terse });

const apart = ({ high, low }: Ends): ReadoutLabel =>
  labelOf(
    "middle",
    fmtBalanceDollars(high.cents - low.cents),
    " apart",
    " apart",
  );

/** A label at each end, or one when a single scenario is at both. */
const endLabels = <P extends Point>(
  { high, low }: Ends<P>,
  label: (at: "high" | "low", point: P) => ReadoutLabel,
): readonly ReadoutLabel[] =>
  high === low
    ? [label("high", high)]
    : [label("high", high), label("low", low)];

/** Where the selected line is from another, in words: "$1,200 below Baseline". A
 *  sign can't say it: "+$1,200 Baseline" reads as the selected line's own gain when
 *  it is the other that has more. */
const placeWords = (own: Point, { cents }: Point, other: string): string => {
  if (cents === own.cents) return ` from ${other}`;
  return ` ${own.cents < cents ? "below" : "above"} ${other}`;
};

const placeLabels = (
  own: Point,
  { high, low }: Ends,
): readonly ReadoutLabel[] => {
  const label = (at: "high" | "low", point: Point, terseName: string) =>
    labelOf(
      at,
      fmtBalanceDollars(Math.abs(point.cents - own.cents)),
      placeWords(own, point, point.name),
      placeWords(own, point, terseName),
    );
  // One other scenario is at one end only: its own. It is nearly always the
  // baseline, whose name is short, so it keeps its name at every width.
  return high === low
    ? [label(high.cents < own.cents ? "low" : "high", high, high.name)]
    : [label("high", high, "highest"), label("low", low, "lowest")];
};

const dayLabels = (reading: DayReading): readonly ReadoutLabel[] => {
  switch (reading.kind) {
    case "gap":
      return [apart(reading)];
    case "range": {
      const ends = endLabels(reading, (at, { name, cents }) =>
        labelOf(at, fmtBalanceDollars(cents), ` ${name}`, ""),
      );
      return ends.length === 1 ? ends : [...ends, apart(reading)];
    }
    case "place":
      return reading.others === null
        ? []
        : placeLabels(reading.own, reading.others);
  }
};

/** The highest and the lowest balance that the day's line must reach. */
const reach = (reading: DayReading): readonly [number, number] => {
  if (reading.kind !== "place") return [reading.high.cents, reading.low.cents];
  const { own, others } = reading;
  return others === null
    ? [own.cents, own.cents]
    : [
        Math.max(own.cents, others.high.cents),
        Math.min(own.cents, others.low.cents),
      ];
};

const daySpan = (
  reading: DayReading,
  day: number,
  { xOf, yOf }: ReadoutScale,
): Span => {
  const [high, low] = reach(reading);
  return {
    x: xOf(day),
    top: yOf(high),
    bottom: yOf(low),
    side: "left",
    labels: dayLabels(reading),
  };
};

export const NOTHING: Readout = {
  spans: [],
  dots: [],
  levels: [],
  drop: null,
  amount: null,
  day: null,
};

const ownDots = (
  reading: DayReading,
  day: number,
  { xOf, yOf }: ReadoutScale,
): Readout["dots"] =>
  reading.kind === "place" ? [{ x: xOf(day), y: yOf(reading.own.cents) }] : [];

/** The reading of the day under the pointer. */
export const hoverReadout = (
  shown: ComparedLines,
  day: number,
  dayText: string,
  scale: ReadoutScale,
): Readout => {
  const chip = { at: scale.xOf(day), text: dayText };
  const reading = hoveredReading(shown, day);
  if (reading === null) return { ...NOTHING, day: chip };
  const y = reading.kind === "place" ? scale.yOf(reading.own.cents) : 0;
  const span = daySpan(reading, day, scale);
  return {
    ...NOTHING,
    spans: [span],
    drop: { x: span.x, fromY: span.bottom },
    dots: ownDots(reading, day, scale),
    amount:
      reading.kind === "place"
        ? {
            at: y,
            text: fmtBalanceDollars(reading.own.cents),
            rule: { toX: chip.at, y },
          }
        : null,
    day: chip,
  };
};

/** The same reading in its `terse` words, for where the names and the dates have
 *  no room. */
export const terseReadout = (readout: Readout): Readout => ({
  ...readout,
  spans: map(
    (span: Span) => ({
      ...span,
      labels: map(
        (label: ReadoutLabel) => ({ ...label, after: label.terse }),
        span.labels,
      ),
    }),
    readout.spans,
  ),
});

/** Under this plot width the two lines at rest have no room for names, in px. */
const TERSE_REST_WIDTH = 640;

/** Whether a reading is in its `terse` words: always when the panel under the chart
 *  has them, and at rest on a narrow plot. */
export const isTerse = (
  names: LineNames,
  hovered: boolean,
  plotWidth: number,
): boolean => names === "panel" || (!hovered && plotWidth < TERSE_REST_WIDTH);

const wholeSpan = (
  whole: Ends<DatedPoint>,
  dayText: (day: number) => string,
  { plotLeft, yOf }: ReadoutScale,
): Span => {
  const ends = endLabels(whole, (at, { name, cents, day }) =>
    labelOf(
      at,
      fmtBalanceDollars(cents),
      ` ${name}, ${dayText(day)}`,
      "",
      at === "high" ? "Highest " : "Lowest ",
    ),
  );
  return {
    x: plotLeft + WHOLE_RANGE_INSET,
    top: yOf(whole.high.cents),
    bottom: yOf(whole.low.cents),
    side: "right",
    labels: ends.length === 1 ? ends : [...ends, apart(whole)],
  };
};

/** The reading with no pointer: the last day's, and `whole` where a set of
 *  lines is compared (`wholeRange`). */
export const restReadout = (
  shown: ComparedLines,
  whole: Ends<DatedPoint> | null,
  days: number,
  dayText: (day: number) => string,
  scale: ReadoutScale,
): Readout => {
  const day = lastReadDay(shown, days);
  const reading = day === null ? null : dayReading(shown, day);
  const { xOf, yOf } = scale;
  // A point at both ends (a flat line) has one level and one dot.
  const points =
    whole === null
      ? []
      : filter(
          (p: DatedPoint, i: number) => i === 0 || p !== whole.high,
          [whole.high, whole.low],
        );
  return {
    ...NOTHING,
    spans: [
      ...(day === null || reading === null
        ? []
        : [daySpan(reading, day, scale)]),
      ...(whole === null ? [] : [wholeSpan(whole, dayText, scale)]),
    ],
    dots: [
      ...(day === null || reading === null ? [] : ownDots(reading, day, scale)),
      ...map((p: DatedPoint) => ({ x: xOf(p.day), y: yOf(p.cents) }), points),
    ],
    levels: map(
      (p: DatedPoint) => ({ toX: xOf(p.day), y: yOf(p.cents) }),
      points,
    ),
  };
};

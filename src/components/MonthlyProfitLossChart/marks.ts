// THE CHART'S MARKS IN PIXELS: each month's bars and markers, the average
// lines with their labels, the series lines, and what the popover must keep
// clear of.
//
// No time scale here: a month's column comes in as `monthX`, which the chart
// takes from `./timeScale` (the lead chart's pixels); a figure's height comes
// in as `y`, over the page's held domain. Pure.
import { filter, flatMap, map, pipe } from "../../fn";
import type { CategoryLook } from "../CategoryMark";
import type { KeepClearRect } from "../KeepClearPopover";
import {
  averageLabelOf,
  labelNudged,
  type LabelNames,
  spreadWithin,
} from "./averageLabels";
import type { ProfitLossChartLabels } from "./labels";
import { barLayoutOf, type SegmentKind, segmentsOf } from "./layout";
import type {
  ProfitLossCategory,
  ProfitLossMode,
  ProfitLossMonth,
} from "./types";

/** A character of the labels' 10 px mono face, and the step from a label's first line to its second. */
export const LABEL_CHAR = 6.1;
export const LABEL_LINE = 11;

/** A month's column in pixels. */
export interface MonthBand {
  readonly x0: number;
  readonly x1: number;
}

export interface Bar {
  readonly category: ProfitLossCategory;
  readonly month: ProfitLossMonth;
  readonly mark: CategoryLook;
  readonly cx: number;
  readonly x: number;
  readonly w: number;
  /** The marker's y: the month's net. */
  readonly my: number;
  readonly s: number;
  readonly segs: readonly {
    readonly kind: SegmentKind;
    readonly y: number;
    readonly h: number;
  }[];
  /** What a pointer must be over to mean this bar: the bar and its marker, padded. */
  readonly hit: KeepClearRect;
}

/** Every category's bar in every month, in the order given. */
export const barsOf = (
  categories: readonly ProfitLossCategory[],
  mode: ProfitLossMode,
  monthX: (month: string) => MonthBand,
  y: (cents: number) => number,
): readonly Bar[] =>
  flatMap(
    (category, place) =>
      flatMap((month): readonly Bar[] => {
        const band = monthX(month.month);
        const layout = barLayoutOf(band.x1 - band.x0, categories.length);
        const centre = layout.centres[place];
        if (band.x1 - band.x0 < 1 || centre === undefined) return [];
        const cx = band.x0 + centre;
        const w = layout.barWidth;
        const segs = map(
          (s) => ({
            kind: s.kind,
            y: y(s.to),
            h: Math.max(0.5, y(s.from) - y(s.to)),
          }),
          segmentsOf(month, mode),
        );
        const my = y(month.netCents);
        const s = Math.min(4.6, Math.max(2.6, w * 0.55));
        const topY = Math.min(my - 8, ...map((g) => g.y, segs));
        const bottomY = Math.max(my + 8, ...map((g) => g.y + g.h, segs));
        // A bar's hit area runs half a margin past it each side, so the hits tile the month without overlapping.
        const hitW = w + layout.margin;
        return [
          {
            category,
            month,
            mark: category.look,
            cx,
            x: cx - w / 2,
            w,
            my,
            s,
            segs,
            hit: {
              x: cx - hitW / 2,
              y: topY - 3,
              w: hitW,
              h: bottomY - topY + 6,
            },
          },
        ];
      }, category.months),
    categories,
  );

/** Where the average labels stand: in the right gutter (`outside`) or inside the plot's right edge. */
export interface AverageLabelLayout {
  readonly outside: boolean;
  /** How wide a label may run, in pixels. */
  readonly room: number;
  /** The plot's top, its height, and the room under it. */
  readonly top: number;
  readonly plotH: number;
  readonly bottom: number;
  /** A figure, short: "$19.6k". */
  readonly format: (cents: number) => string;
  readonly words?: ProfitLossChartLabels;
}

export interface AverageLine {
  readonly id: string;
  readonly mark: CategoryLook;
  readonly avg: number;
  readonly y: number;
  readonly words: readonly string[];
  readonly labelY: number;
  /** Was the label pushed off its line by a neighbour? Then a leader ties it back. */
  readonly nudged: boolean;
}

/** Each category's average line, with its label pushed clear of the others. */
export const averagesOf = (
  categories: readonly ProfitLossCategory[],
  names: readonly LabelNames[],
  y: (cents: number) => number,
  layout: AverageLabelLayout,
): readonly AverageLine[] => {
  const { outside, room, top, plotH, bottom } = layout;
  const lines = flatMap((category, place) => {
    const avg = category.averageCents;
    if (avg === null) return [];
    // THE LABEL NAMES ITS CATEGORY: never the colour or the shape alone.
    const words = averageLabelOf(
      names[place] ?? {
        name: category.id,
        short: category.id,
        abbreviation: category.id,
      },
      layout.format(Math.round(avg)),
      Math.floor(room / LABEL_CHAR),
      outside ? 2 : 1,
      layout.words,
    );
    return [{ id: category.id, mark: category.look, avg, y: y(avg), words }];
  }, categories);
  // In the gutter a label is two lines, the name level with its line; inside the plot it is one line just above it.
  const base = (lineY: number): number => (outside ? lineY - 1 : lineY - 5);
  const labelYs = outside
    ? spreadWithin(
        map((l) => base(l.y), lines),
        LABEL_LINE + 15,
        top + 8,
        top + plotH + bottom - LABEL_LINE - 3,
      )
    : spreadWithin(
        map((l) => base(l.y), lines),
        13,
        top + 10,
        top + plotH - 2,
      );
  return map((l, i) => {
    const labelY = labelYs[i] ?? base(l.y);
    // The labels are one colour, so a label moved off its line is tied back to it by a leader.
    return { ...l, labelY, nudged: labelNudged(base(l.y), labelY) };
  }, lines);
};

export interface Trace {
  readonly id: string;
  readonly mark: CategoryLook;
  readonly pts: readonly (readonly [number, number])[];
}

/** Each category's series line: its markers joined month to month (two or more). */
export const tracesOf = (
  categories: readonly ProfitLossCategory[],
  bars: readonly Bar[],
): readonly Trace[] =>
  flatMap((category) => {
    const own = filter((b) => b.category.id === category.id, bars);
    const pts = map((b) => [b.cx, b.my] as const, own);
    return pts.length < 2
      ? []
      : [{ id: category.id, mark: category.look, pts }];
  }, categories);

/** What the popover must not cover, in the host's pixels: every slice on $0
 *  and every marker, each average line and its label, the series lines, and
 *  the hovered bar. */
export const popoverBlocksOf = (
  hovered: Bar,
  marks: {
    readonly bars: readonly Bar[];
    readonly averages: readonly AverageLine[];
    readonly traces: readonly Trace[];
    readonly left: number;
    readonly right: number;
    readonly labelRect: (labelY: number) => KeepClearRect;
  },
): readonly KeepClearRect[] => [
  ...flatMap(
    (b) => [
      ...pipe(
        b.segs,
        filter((s) => s.kind === "profit" || s.kind === "loss"),
        map((s) => ({ x: b.x, y: s.y, w: b.w, h: s.h })),
      ),
      { x: b.cx - 7, y: b.my - 7, w: 14, h: 14 },
    ],
    marks.bars,
  ),
  ...flatMap(
    (a) => [
      { x: marks.left, y: a.y - 3, w: marks.right - marks.left, h: 6 },
      marks.labelRect(a.labelY),
    ],
    marks.averages,
  ),
  ...flatMap(
    (t) =>
      flatMap(([x1, y1], i) => {
        const [x0, y0] = t.pts[i] as readonly [number, number];
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5));
        return Array.from({ length: n + 1 }, (_, k) => ({
          x: x0 + ((x1 - x0) * k) / n - 2,
          y: y0 + ((y1 - y0) * k) / n - 2,
          w: 4,
          h: 4,
        }));
      }, t.pts.slice(1)),
    marks.traces,
  ),
  hovered.hit,
];

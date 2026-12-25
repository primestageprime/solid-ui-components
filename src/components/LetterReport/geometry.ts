// ============================================
// LetterReport — the drawn marks (pure): the ring of a mix and the balance
// line. Paths use only M, L and C with absolute coordinates, so that a program
// that turns the page into a PDF can read them.
// ============================================
import {
  filter,
  findIndex,
  flatMap,
  join,
  map,
  pipe,
  sum,
} from "../../fn";
import { textWidth } from "./textWidth";

const r2 = (n: number): string => (Math.round(n * 100) / 100).toString();

/** A circular arc from angle `a0` to `a1` (radians, clockwise from 12 o'clock)
 *  as cubic Béziers, each of a quarter turn or less. */
export const arcPath = (
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
): string => {
  const at = (a: number): readonly [number, number] => [
    cx + r * Math.sin(a),
    cy - r * Math.cos(a),
  ];
  const steps = Math.max(1, Math.ceil((a1 - a0) / (Math.PI / 2) - 1e-9));
  const da = (a1 - a0) / steps;
  const k = (4 / 3) * Math.tan(da / 4) * r;
  const [x0, y0] = at(a0);
  // The tangent at angle a, clockwise: (cos a, sin a).
  const curve = (_: unknown, i: number): string => {
    const s = a0 + i * da;
    const e = s + da;
    const [sx, sy] = at(s);
    const [ex, ey] = at(e);
    return ` C${r2(sx + k * Math.cos(s))} ${r2(sy + k * Math.sin(s))} ${r2(ex - k * Math.cos(e))} ${r2(ey - k * Math.sin(e))} ${r2(ex)} ${r2(ey)}`;
  };
  return `M${r2(x0)} ${r2(y0)}${join("", map(curve, Array.from({ length: steps })))}`;
};

/** The ring's box, radius and band width, in its own units. */
export const RING = { size: 150, r: 58, width: 14, gap: 0.05 } as const;

/** The room for a total of `type` px inside the band of a ring drawn `size` px
 *  wide. The total stands over the middle, where the hole is narrower. */
export const ringRoom = (size: number, type: number): number => {
  const hole = ((RING.r - RING.width / 2) / RING.size) * size;
  // The middle of its line is 8.5 px up, and a capital is 0.74 of the type.
  const top = 8.5 + 0.37 * type;
  const air = 1.2;
  return 2 * (Math.sqrt(hole ** 2 - top ** 2) - air);
};

export interface RingArc {
  readonly d: string;
  /** The place of its slice in the mix. */
  readonly slice: number;
}

/** One arc per slice with a value, clockwise from 12 o'clock, with a small gap
 *  between slices. A slice too thin for the gap is a hairline arc. */
export const ringArcs = (values: readonly number[]): readonly RingArc[] => {
  const total = sum(values);
  if (total <= 0) return [];
  const many = filter((v: number) => v > 0, values).length > 1;
  const gap = many ? RING.gap : 0;
  const turn = (v: number) => (Math.max(0, v) / total) * 2 * Math.PI;
  const half = RING.size / 2;
  return flatMap((v: number, i: number): RingArc[] => {
    if (v <= 0) return [];
    const from = sum(map(turn, values.slice(0, i)));
    const start = from + gap / 2;
    const end = Math.max(start + 0.01, from + turn(v) - gap / 2);
    const stop = Math.min(end, start + 2 * Math.PI - 0.001);
    return [{ d: arcPath(half, half, RING.r, start, stop), slice: i }];
  }, values);
};

/** One day of the line: its date and its value. */
export type LetterChartPoint = readonly [string, number];

interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface BalanceLine {
  /** The line as `M … L …`. */
  readonly d: string;
  /** The x where the line ends: labels sit to its right. */
  readonly plotRight: number;
  readonly floorY: number;
  readonly low: Spot;
  readonly last: Spot;
}

export const CHART = { width: 420, height: 76 } as const;

const LABEL_SIZE = 12;
/** The room between the line's end and the labels at its right. */
const LABEL_GAP = 8;
/** Where the line ends beside labels of a usual length, and their width. */
const USUAL = { plotRight: 364, label: 48.5 } as const;
/** Where a long label ends: the padding of the card stays free. */
const LABELS_END = 408;

/** The line gives way to the labels at its right, so they never leave the
 *  chart. */
const plotRightFor = (labels: readonly string[]): number => {
  const widest = Math.max(
    0,
    ...map((words: string) => textWidth(words, LABEL_SIZE), labels),
  );
  return widest <= USUAL.label
    ? USUAL.plotRight
    : Math.floor(LABELS_END - LABEL_GAP - widest);
};

/** The lowest y of a line that goes under the floor: the low label has its
 *  place under it. */
const LOWEST = 54;

/** One point per week, plus the lowest day and the last day, so the low dot
 *  sits on the line. The floor is the rule at the bottom. When a value is under
 *  the floor, the rule moves up and the whole line stands over the low label.
 *  `labels` are the words at the right of the line. */
export const balanceLine = (
  points: readonly LetterChartPoint[],
  floor: number,
  lowDate: string,
  labels: readonly string[] = [],
): BalanceLine => {
  const left = 4;
  const plotRight = plotRightFor(labels);
  const top = 6;
  const n = points.length;
  const values = map(([, v]: LetterChartPoint) => v, points);
  const max = Math.max(floor + 1, ...values);
  const min = Math.min(floor, ...values);
  const lowest = min < floor ? LOWEST : 60;
  const perUnit = (lowest - top) / (max - min);
  const floorY = lowest - (floor - min) * perUnit;
  const x = (i: number): number =>
    left + (n <= 1 ? 0 : (i / (n - 1)) * (plotRight - left));
  const y = (v: number): number => floorY - (v - floor) * perUnit;
  const lowAt = Math.max(
    0,
    findIndex(([date]: LetterChartPoint) => date === lowDate, points),
  );
  const spot = (i: number): Spot => ({ x: x(i), y: y(values[i] ?? floor) });
  const drawn = (i: number): boolean =>
    i % 7 === 0 || i === lowAt || i === n - 1;
  const d = pipe(
    values,
    map((_v: number, i: number) => i),
    filter(drawn),
    map((i: number, k: number) => {
      const at = spot(i);
      return `${k === 0 ? "M" : "L"}${r2(at.x)} ${r2(at.y)}`;
    }),
    join(" "),
  );
  return { d, plotRight, floorY, low: spot(lowAt), last: spot(n - 1) };
};

/** Where a label stands in the chart, in px from its left top corner. */
export interface LabelSpot {
  readonly x: number;
  readonly y: number;
}

/** The low label stands under its dot. That point is the lowest of the line, so
 *  the line is never there. It stands between the dot and the floor rule when
 *  there is room, else under both. It ends where the line ends. */
export const lowLabelAt = (line: BalanceLine, words: string): LabelSpot => ({
  x: Math.max(
    0,
    Math.min(
      Math.max(4, line.low.x - 8),
      line.plotRight - textWidth(words, LABEL_SIZE, "strong"),
    ),
  ),
  y:
    line.low.y > line.floorY || line.low.y + 20 <= line.floorY - 1
      ? line.low.y + 6
      : Math.max(line.floorY + 3, line.low.y + 4),
});

export const floorLabelAt = (line: BalanceLine): LabelSpot => ({
  x: line.plotRight + LABEL_GAP,
  y: line.floorY - 7,
});

/** The end label stands right of the line's end, on its own side of the floor
 *  label. With no room above the floor label, it stands under it. */
export const endLabelAt = (line: BalanceLine): LabelSpot => {
  const above = Math.min(line.last.y - 7, line.floorY - 22);
  const under = Math.max(line.last.y - 7, line.floorY + 8);
  return {
    x: line.plotRight + LABEL_GAP,
    y: line.last.y > line.floorY || line.floorY < 22 ? under : above,
  };
};

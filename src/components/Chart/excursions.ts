// ============================================
// Excursions — pure core, no DOM, no Solid.
//
// Where a line LEAVES a y range and where it COMES BACK. A held y domain
// narrower than the data (a robust fit) clips the line; `ExcursionMarks`
// draws a triangle just outside the plot at each of these points, so every
// excursion shows twice (out, back), not once per off-scale sample.
//
//   * Where the line crosses an edge, the mark is at the crossing x, where
//     the segment meets the edge level.
//   * Where an off-scale stretch starts or ends at a gap (NaN) or at the end
//     of the data, the mark is at that sample.
//   * Where the line is off-scale at the window's x0 or x1, the mark is at
//     that window edge.
//
// `mergeOverlapping` then folds marks on the same edge closer than one mark's
// width into ONE mark in the middle of the run.
// ============================================
import { filter, findIndex, flatMap, map, sortBy } from "../../fn";

/** One sample, in data units. A NaN `y` is a gap. */
export interface ExcursionPoint {
  readonly x: number;
  readonly y: number;
}

export type ExcursionEdge = "top" | "bottom";

/** One exit or return, in data units. */
export interface Excursion {
  readonly x: number;
  readonly edge: ExcursionEdge;
  readonly kind: "exit" | "return";
}

/** A mark in pixel space. */
export interface ExcursionMark {
  readonly x: number;
  readonly edge: ExcursionEdge;
}

type Side = ExcursionEdge | "in";

const sideOf = (y: number, lo: number, hi: number): Side =>
  y > hi ? "top" : y < lo ? "bottom" : "in";

const finite = (p: ExcursionPoint | undefined): p is ExcursionPoint =>
  p !== undefined && Number.isFinite(p.y);

/** The x where segment a→b meets the level y = v. */
const crossAt = (a: ExcursionPoint, b: ExcursionPoint, v: number): number =>
  a.x + ((v - a.y) * (b.x - a.x)) / (b.y - a.y);

/** The exits and returns of one consecutive, finite pair. */
const pairExcursions = (
  a: ExcursionPoint,
  b: ExcursionPoint,
  lo: number,
  hi: number,
): Excursion[] => {
  const from = sideOf(a.y, lo, hi);
  const to = sideOf(b.y, lo, hi);
  if (from === to) return [];
  const level = (e: ExcursionEdge) => (e === "top" ? hi : lo);
  const back: Excursion[] =
    from === "in"
      ? []
      : [{ x: crossAt(a, b, level(from)), edge: from, kind: "return" }];
  const out: Excursion[] =
    to === "in"
      ? []
      : [{ x: crossAt(a, b, level(to)), edge: to, kind: "exit" }];
  return [...back, ...out];
};

/** The line's value at x, or NaN outside the points or in a gap. */
const valueAt = (points: readonly ExcursionPoint[], x: number): number => {
  const i = findIndex((p: ExcursionPoint) => p.x >= x, points);
  if (i < 0) return Number.NaN;
  if (points[i].x === x) return points[i].y;
  if (i === 0) return Number.NaN;
  const a = points[i - 1];
  const b = points[i];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
};

/**
 * Every exit and return of `points` (sorted by x) against `yDomain`, inside
 * `xDomain`, in x order. See the module header for where each mark goes.
 */
export const excursions = (
  points: readonly ExcursionPoint[],
  yDomain: readonly [number, number],
  xDomain: readonly [number, number],
): Excursion[] => {
  const [lo, hi] = yDomain;
  const [x0, x1] = xDomain;
  const marks = flatMap((p: ExcursionPoint, i: number): Excursion[] => {
    if (!finite(p)) return [];
    const side = sideOf(p.y, lo, hi);
    const prev = points[i - 1];
    const next = points[i + 1];
    const crossings = finite(prev) ? pairExcursions(prev, p, lo, hi) : [];
    const start: Excursion[] =
      side !== "in" && !finite(prev)
        ? [{ x: p.x, edge: side, kind: "exit" }]
        : [];
    const end: Excursion[] =
      side !== "in" && !finite(next)
        ? [{ x: p.x, edge: side, kind: "return" }]
        : [];
    return [...crossings, ...start, ...end];
  }, points);
  const windowEdge = (x: number, kind: Excursion["kind"]): Excursion[] => {
    const v = valueAt(points, x);
    const side = Number.isFinite(v) ? sideOf(v, lo, hi) : "in";
    return side === "in" ? [] : [{ x, edge: side, kind }];
  };
  return [
    ...windowEdge(x0, "exit"),
    ...filter((c: Excursion) => c.x > x0 && c.x < x1, marks),
    ...windowEdge(x1, "return"),
  ];
};

/** Runs of xs (sorted) where each is closer than `width` to the one before. */
const runsOf = (xs: readonly number[], width: number): number[][] => {
  const runs: number[][] = [];
  // One pass that extends the last run or opens a new one — a loop, as in
  // outOfRange.ts, so the grouping reads in one place.
  for (const x of xs) {
    const last = runs[runs.length - 1];
    if (last && x - last[last.length - 1] < width) last.push(x);
    else runs.push([x]);
  }
  return runs;
};

/**
 * Marks on the same edge closer than `width` px would overlap: each such run
 * becomes ONE mark at the middle of the run (between its first and last).
 * Top marks first, then bottom, each in x order.
 */
export const mergeOverlapping = (
  marks: readonly ExcursionMark[],
  width: number,
): ExcursionMark[] =>
  flatMap(
    (edge: ExcursionEdge) => {
      const xs = sortBy(
        (x: number) => x,
        map(
          (m: ExcursionMark) => m.x,
          filter((m: ExcursionMark) => m.edge === edge, marks),
        ),
      );
      return map(
        (run: number[]) => ({ x: (run[0] + run[run.length - 1]) / 2, edge }),
        runsOf(xs, width),
      );
    },
    ["top", "bottom"] as const,
  );

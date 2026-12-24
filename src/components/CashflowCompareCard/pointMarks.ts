// pointMarks — days of a line that have a caption, such as "Truck repair −$12,500",
// and where each caption goes. Pure: the caller measures the captions.
import { filter, find, findIndex, flatMap, map, some, sum } from "../../fn";
import { sortBy } from "../../fn/sortBy";
import type { Cell } from "../DateAxis";
import { type DrawnLine, balanceOn } from "./comparedLines";
import type { LineExtent, LinesUnder } from "./linesUnder";
import { type Box, LABEL_HEIGHT, type PlotBox } from "./placeReadout";
import { fmtSignedDollars } from "./readout";

export interface PointMark {
  /** The day, in UTC as the chart's days are. */
  readonly date: Date;
  /** The `id` of the line that the dot is on. */
  readonly lineId: string;
  /** What happened, in a few words: "Truck repair". */
  readonly label: string;
  /** In whole cents, shown after the label with its sign: "−$12,500". */
  readonly cents?: number;
}

/** A dot at the chart's scale, and its caption. */
export interface DrawnPoint {
  readonly x: number;
  readonly y: number;
  readonly color: string | undefined;
  readonly label: string;
  readonly amount: string | null;
}

interface At {
  readonly x: number;
  readonly y: number;
}
/** The thin line from a dot to a caption that is not right beside it. */
export interface Leader {
  readonly from: At;
  readonly to: At;
}
export interface PlacedCaption {
  readonly box: Box;
  readonly leader: Leader | null;
}

/** The dot's radius. */
export const POINT_RADIUS = 3.5;
/** From a dot's middle to its caption, at least and at most. */
const NEAR = 8;
const FAR = 110;
/** A caption further than this from its dot has a leader. */
const BESIDE = 12;
/** The least distance from a caption to a line, and to another box. */
const CLEAR = 3;
/** How far a caption can be left or right of its dot. */
const ASIDE = 48;
/** The distance between two places that are tried. */
const DOWN = 4;
const ACROSS = 16;
/** A caption covers a day's upright line only to save more than this distance. */
const COVERING = 60;
/** How many captions choose in every order: four have 24. */
const IN_EVERY_ORDER = 4;
/** A leader crosses a line only to save more than this distance. */
const CROSSING = 40;

/** Each point that is on a selected line and on the chart, with a balance that
 *  day. In the order they were given. */
export const pointsOn = (
  marks: readonly PointMark[],
  days: readonly Cell[],
  selected: readonly DrawnLine[],
  { xOf, yOf }: {
    readonly xOf: (day: number) => number;
    readonly yOf: (cents: number) => number;
  },
): readonly DrawnPoint[] =>
  flatMap((mark: PointMark): readonly DrawnPoint[] => {
    const at = mark.date.getTime();
    const day = findIndex(
      ({ start, end }: Cell) => start.getTime() <= at && at < end.getTime(),
      days,
    );
    const drawn = find(({ line }: DrawnLine) => line.id === mark.lineId, selected);
    const cents = drawn && day >= 0 ? balanceOn(drawn.line, day) : null;
    return drawn === undefined || cents === null
      ? []
      : [
          {
            x: xOf(day),
            y: yOf(cents),
            color: drawn.line.color,
            label: mark.label,
            amount: mark.cents === undefined ? null : fmtSignedDollars(mark.cents),
          },
        ];
  }, marks);

const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const isNear = (a: Box, b: Box): boolean =>
  a.left < b.left + b.width + CLEAR &&
  b.left < a.left + a.width + CLEAR &&
  a.top < b.top + b.height + CLEAR &&
  b.top < a.top + a.height + CLEAR;

/** Whether the leader comes into the box. */
export const leaderMeets = ({ from, to }: Leader, box: Box): boolean => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  let [enter, leave] = [0, 1];
  for (const [at, step, low, high] of [
    [from.x, dx, box.left, box.left + box.width],
    [from.y, dy, box.top, box.top + box.height],
  ] as const) {
    if (step === 0) {
      if (at <= low || at >= high) return false;
      continue;
    }
    const [a, b] = [(low - at) / step, (high - at) / step];
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter < leave;
};

const leadersCross = (a: Leader, b: Leader): boolean => {
  const side = (l: Leader, p: At): number =>
    Math.sign(
      (l.to.x - l.from.x) * (p.y - l.from.y) -
        (l.to.y - l.from.y) * (p.x - l.from.x),
    );
  return (
    side(a, b.from) !== side(a, b.to) && side(b, a.from) !== side(b, a.to)
  );
};

const boxAround = ({ from, to }: Leader): Box => ({
  left: Math.min(from.x, to.x),
  top: Math.min(from.y, to.y),
  width: Math.abs(to.x - from.x),
  height: Math.abs(to.y - from.y),
});

const dotBox = ({ x, y }: At): Box => ({
  left: x - POINT_RADIUS,
  top: y - POINT_RADIUS,
  width: 2 * POINT_RADIUS,
  height: 2 * POINT_RADIUS,
});

interface Choice {
  readonly box: Box;
  readonly distance: number;
  /** From the dot to the caption. It is drawn only where they are apart. */
  readonly path: Leader;
  /** The distance, and more for what the leader or the caption crosses. */
  readonly cost: number;
  readonly endsAtDot: boolean;
  readonly startsAtDot: boolean;
}
const hasLeader = ({ distance }: Choice): boolean => distance > BESIDE;

export interface CaptionSurroundings {
  readonly taken: readonly Box[];
  readonly lines: LinesUnder;
  /** Where the upright lines of the days are, such as today's. */
  readonly uprights?: readonly number[];
}

/** Every place for one caption that is off the lines, the other dots and what is
 *  taken, the best first. */
const choicesFor = (
  { x, y }: At,
  width: number,
  plot: PlotBox,
  fixed: readonly Box[],
  lines: LinesUnder,
  uprights: readonly number[],
): readonly Choice[] => {
  if (width > plot.right - plot.left) return [];
  const [first, last] = [x - ASIDE - width, x + ASIDE];
  const held = (left: number) => clamp(left, plot.left, plot.right - width);
  const [endsAt, startsAt] = [held(x + NEAR - width), held(x - NEAR)];
  const lefts = new Set([
    held(x + NEAR),
    held(x - NEAR - width),
    held(x - width / 2),
    endsAt,
    startsAt,
    ...Array.from({ length: Math.floor((last - first) / ACROSS) + 1 }, (_, i) =>
      held(first + i * ACROSS),
    ),
  ]);
  const straightDown = lines(x, x);
  const tops = Array.from(
    {
      length: Math.max(
        0,
        Math.floor((plot.bottom - plot.top - LABEL_HEIGHT) / DOWN) + 1,
      ),
    },
    (_, i) => plot.top + i * DOWN,
  );
  const choices = flatMap((left: number): readonly Choice[] => {
    const under = lines(left - CLEAR, left + width + CLEAR);
    const covers = some(
      (upright: number) =>
        upright > left - CLEAR && upright < left + width + CLEAR,
      uprights,
    );
    return flatMap((top: number): readonly Choice[] => {
      const box = { left, top, width, height: LABEL_HEIGHT };
      const to = {
        x: clamp(x, left, left + width),
        y: clamp(y, top, top + LABEL_HEIGHT),
      };
      const distance = Math.hypot(to.x - x, to.y - y);
      if (
        distance < NEAR ||
        distance > FAR ||
        some(
          (line: LineExtent) =>
            line.top < top + LABEL_HEIGHT + CLEAR && line.bottom > top - CLEAR,
          under,
        ) ||
        some((other: Box) => isNear(box, other), fixed)
      )
        return [];
      // The leader starts past the dot, where the dot's own line is.
      const past = (POINT_RADIUS + 2) / distance;
      const path = {
        from: { x: x + (to.x - x) * past, y: y + (to.y - y) * past },
        to,
      };
      if (
        distance > BESIDE &&
        some((other: Box) => leaderMeets(path, other), fixed)
      )
        return [];
      const [low, high] = [
        Math.min(path.from.y, to.y),
        Math.max(path.from.y, to.y),
      ];
      const crossesLine = some(
        (line: LineExtent) => line.top <= high && line.bottom >= low,
        to.x === x
          ? straightDown
          : lines(Math.min(path.from.x, to.x), Math.max(path.from.x, to.x)),
      );
      return [
        {
          box,
          distance,
          path,
          cost:
            distance +
            (crossesLine ? CROSSING : 0) +
            (covers ? COVERING : 0),
          endsAtDot: left === endsAt,
          startsAtDot: left === startsAt,
        },
      ];
    }, tops);
  }, [...lefts]);
  return sortBy((choice: Choice) => choice.cost, choices);
};

/** Whether two captions, with their leaders, keep clear of each other. */
const areApart = (a: Choice, b: Choice): boolean =>
  !isNear(a.box, b.box) &&
  !(hasLeader(a) && leaderMeets(a.path, b.box)) &&
  !(hasLeader(b) && leaderMeets(b.path, a.box)) &&
  !(hasLeader(a) && hasLeader(b) && leadersCross(a.path, b.path));

/** The places that a try chooses from first. Captions that all end at their dots, or
 *  that all start there, stand like stairs, so each leader passes the captions
 *  above it. */
const LEANINGS: readonly ((choice: Choice) => boolean)[] = [
  () => true,
  ({ endsAtDot }) => endsAtDot,
  ({ startsAtDot }) => startsAtDot,
];

/** Every order of the items. */
const orders = (items: readonly number[]): readonly (readonly number[])[] =>
  items.length < 2
    ? [items]
    : flatMap(
        (item: number) =>
          map(
            (rest: readonly number[]) => [item, ...rest],
            orders(filter((other: number) => other !== item, items)),
          ),
        items,
      );

type Chosen = readonly (Choice | null)[];

/** Whether `a` is better than `b`: it shows the first point that only one of them
 *  shows, or it shows the same ones nearer to their dots. */
const isBetter = (a: Chosen, b: Chosen): boolean => {
  const differs = findIndex(
    (choice: Choice | null, i: number) => (choice === null) !== (b[i] === null),
    a,
  );
  if (differs >= 0) return a[differs] !== null;
  const total = (chosen: Chosen) =>
    sum(map((choice: Choice | null) => choice?.cost ?? 0, chosen));
  return total(a) < total(b);
};

/**
 * A place for each caption, or null for one that has no room. A caption goes to
 * the nearest place that is off every line, every other caption, every dot and
 * the boxes in `taken`. Its leader crosses no caption and no other leader, and a
 * line of the chart only where that is much shorter. The same is true for a
 * caption and the upright line of a day. One caption can take the
 * place that another needs, so the first few choose in every order and with every
 * leaning, and the best result stays. Where the chart is small, the last points are left out.
 */
export const placeCaptions = (
  points: readonly At[],
  widths: readonly number[],
  plot: PlotBox,
  { taken, lines, uprights = [] }: CaptionSurroundings,
): readonly (PlacedCaption | null)[] => {
  const dots = map(dotBox, points);
  const choices = map(
    (point: At, p: number) =>
      choicesFor(
        point,
        widths[p] ?? 0,
        plot,
        [...taken, ...filter((_, i: number) => i !== p, dots)],
        lines,
        uprights,
      ),
    points,
  );
  const all = map((_, i: number) => i, points);
  const inOrders = orders(all.slice(0, IN_EVERY_ORDER));
  const tries = flatMap((leans: (choice: Choice) => boolean) => {
    const leaning = map((of: readonly Choice[]) => filter(leans, of), choices);
    return map((order: readonly number[]): Chosen => {
      const chosen: (Choice | null)[] = map(() => null, points);
      const isFree = (choice: Choice): boolean =>
        !some(
          (other: Choice | null) => other !== null && !areApart(choice, other),
          chosen,
        );
      for (const p of [...order, ...all.slice(IN_EVERY_ORDER)])
        chosen[p] =
          find(isFree, leaning[p] ?? []) ?? find(isFree, choices[p] ?? []) ?? null;
      return chosen;
    }, inOrders);
  }, LEANINGS);
  let best: Chosen = map(() => null, points);
  for (const chosen of tries) if (isBetter(chosen, best)) best = chosen;
  return map(
    (choice: Choice | null) =>
      choice && {
        box: choice.box,
        leader: hasLeader(choice) ? choice.path : null,
      },
    best,
  );
};

/** What the captions take on the plot, for the labels of the reading to keep off:
 *  each caption, its leader and each dot. */
export const captionBoxes = (
  points: readonly At[],
  captions: readonly (PlacedCaption | null)[],
): readonly Box[] => [
  ...map(dotBox, points),
  ...flatMap(
    (caption: PlacedCaption | null): readonly Box[] =>
      caption === null
        ? []
        : caption.leader === null
          ? [caption.box]
          : [caption.box, boxAround(caption.leader)],
    captions,
  ),
];

// ============================================
// Motion recipes — one pure function per verb of the animation algebra.
//
//   recipe : (Scene of measured boxes, theme) → Step[]
//
// No DOM and no pixels: every distance is a difference between two measured
// boxes. Three laws hold, and recipes.test.ts checks them:
//   • shifting every box by a constant changes nothing;
//   • scaling every box by k scales every distance by k;
//   • remove and delete are emerge and create played backwards.
// ============================================
import { filter, map, some, sortBy } from "../fn";
import { sortWith } from "../fn/sortWith";
import type { MotionTheme } from "./themes";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A thing and where it is. Generic so the recipes never see an Element. */
export interface Placed<T> {
  item: T;
  box: Box;
}

/** A thing that was at `from` and now rests at `box`. */
export interface Moved<T> extends Placed<T> {
  from: Box;
}

export interface Scene<T> {
  /** What the verb is about. */
  subjects: readonly Placed<T>[];
  /** The container it emerges from or returns to, or the sibling it joins. */
  origin?: Box;
  /** Everything else the change displaced. */
  moved: readonly Moved<T>[];
}

export type Frame = Record<string, string | number>;

export interface Step<T> {
  item: T;
  frames: Frame[];
  ms: number;
  delayMs: number;
  easing: string;
}

export type Verb =
  | "create"
  | "createIncrementally"
  | "insert"
  | "emerge"
  | "siblingsArrive"
  | "edit"
  | "sort"
  | "remove"
  | "delete";

export type Recipe = <T>(scene: Scene<T>, theme: MotionTheme) => Step<T>[];

// ── Geometry ──────────────────────────────────────────────────────────────

export type Side = "right" | "bottom" | "left" | "top";

// Ties go to the earlier side, so a full-width child uses the right edge.
const SIDES: readonly Side[] = ["right", "bottom", "left", "top"];

const isHorizontal = (side: Side): boolean =>
  side === "right" || side === "left";

/** +1 when moving out through this side increases the coordinate. */
const outward = (side: Side): 1 | -1 =>
  side === "right" || side === "bottom" ? 1 : -1;

/** One edge of a box, as a viewport coordinate. */
const edge = (box: Box, side: Side): number => {
  const edges: Record<Side, number> = {
    right: box.left + box.width,
    bottom: box.top + box.height,
    left: box.left,
    top: box.top,
  };
  return edges[side];
};

const OPPOSITE: Record<Side, Side> = {
  right: "left",
  left: "right",
  top: "bottom",
  bottom: "top",
};

const centreOf = (box: Box): Box => ({
  left: box.left + box.width / 2,
  top: box.top + box.height / 2,
  width: 0,
  height: 0,
});

/** How far a box reaches past one edge of a container. Negative = short of it. */
const reach = (container: Box, side: Side, box: Box): number =>
  (edge(box, side) - edge(container, side)) * outward(side);

/** How much clear space is between them, if the box is on this side. */
const clearance = (container: Box, side: Side, box: Box): number =>
  (edge(box, OPPOSITE[side]) - edge(container, side)) * outward(side);

const sideWithMost = (score: (side: Side) => number): Side =>
  sortWith((a: Side, b: Side) => score(b) - score(a), SIDES)[0];

interface Doorway {
  side: Side;
  /** Does the child rest outside the container, or inside it? */
  outside: boolean;
}

/**
 * The container edge that a child passes through. Outside (its centre is past
 * an edge): the side with the most clear space between them, so a tall list
 * beside a short card comes out of the card's side. Inside: the nearest edge.
 */
export const doorwayOf = (container: Box, child: Box): Doorway => {
  const centre = centreOf(child);
  const outside = some((side) => reach(container, side, centre) > 0, SIDES);
  const score = outside ? clearance : reach;
  return { side: sideWithMost((side) => score(container, side, child)), outside };
};

/** The smallest box around all of them. */
const around = (boxes: readonly Box[]): Box => {
  const left = Math.min(...map((b) => b.left, boxes));
  const top = Math.min(...map((b) => b.top, boxes));
  return {
    left,
    top,
    width: Math.max(...map((b) => edge(b, "right"), boxes)) - left,
    height: Math.max(...map((b) => edge(b, "bottom"), boxes)) - top,
  };
};

/**
 * Children of one container move as a group, so they share the group's doorway:
 * a row that wraps does not split over two edges. A child that is not on the
 * group's side of the container keeps its own.
 */
const doorwayInGroup =
  (container: Box, group: readonly Box[]) =>
  (child: Box): Doorway => {
    const own = doorwayOf(container, child);
    const shared = doorwayOf(container, around(group));
    const fits =
      shared.outside === own.outside &&
      (!shared.outside || reach(container, shared.side, centreOf(child)) > 0);
    return fits ? shared : own;
  };

const px = (n: number): string => `${n}px`;

const translate = (x: number, y: number): string => `${px(x)} ${px(y)}`;

const along = (side: Side, distance: number): string =>
  isHorizontal(side) ? translate(distance, 0) : translate(0, distance);

/** Cut `depth` off one side, and leave the others open for shadows and focus rings. */
const cut = (side: Side, depth: number): string => {
  const inset = (s: Side) => (s === side ? px(depth) : "-100%");
  return `inset(${inset("top")} ${inset("right")} ${inset("bottom")} ${inset("left")})`;
};

interface Passage {
  /** Signed distance from the resting place back to the container's edge. */
  distance: number;
  frames: Frame[];
}

/**
 * A child passing through the container's edge. At the start it is flush behind
 * that edge and fully cut away; the cut moves with it, so it only ever shows on
 * its own side of the edge. A child outside comes out of the edge; a child
 * inside comes in through it.
 */
const passage = (
  container: Box,
  child: Box,
  { side, outside }: Doorway,
): Passage => {
  const hidden = outside ? OPPOSITE[side] : side;
  const size = isHorizontal(side) ? child.width : child.height;
  const wall = edge(container, side);
  const distance = wall - edge(child, outside ? side : OPPOSITE[side]);
  // Never cut at rest: a child that overlaps the edge ends whole, without a snap.
  const restCut = Math.min(
    0,
    (wall - edge(child, hidden)) * outward(OPPOSITE[hidden]),
  );
  return {
    distance,
    frames: [
      { translate: along(side, distance), clipPath: cut(hidden, size) },
      { translate: translate(0, 0), clipPath: cut(hidden, restCut) },
    ],
  };
};

// ── Time ──────────────────────────────────────────────────────────────────

/** The wait before the i-th of n. The last one never waits past cascadeMs. */
export const cascadeDelay = (
  i: number,
  n: number,
  theme: MotionTheme,
): number => i * Math.min(theme.staggerMs, theme.cascadeMs / Math.max(1, n - 1));

/** Reading order from the measured boxes: top to bottom, then left to right. */
const readingOrder = <T>(placed: readonly Placed<T>[]): Placed<T>[] =>
  sortWith(
    (a, b) => a.box.top - b.box.top || a.box.left - b.box.left,
    placed,
  );

// ── Shared steps ──────────────────────────────────────────────────────────

const pop = (theme: MotionTheme): Frame[] => [
  { opacity: 0, scale: theme.popFrom },
  { opacity: 1, scale: 1 },
];

/** Each subject appears where it rests, in the order given. */
const appear = <T>(
  subjects: readonly Placed<T>[],
  theme: MotionTheme,
  waitMs: (i: number) => number,
): Step<T>[] =>
  map(
    ({ item }, i) => ({
      item,
      frames: pop(theme),
      ms: theme.enterMs,
      delayMs: waitMs(i),
      easing: theme.arrive,
    }),
    subjects,
  );

/** Each subject travels to where it rests, nearest first. */
const travel = <T>(
  subjects: readonly Placed<T>[],
  theme: MotionTheme,
  passageOf: (box: Box) => Passage,
): Step<T>[] => {
  const trips = sortBy(
    (trip: { item: T } & Passage) => Math.abs(trip.distance),
    map(({ item, box }) => ({ item, ...passageOf(box) }), subjects),
  );
  return map(
    ({ item, frames }, i) => ({
      item,
      frames,
      ms: theme.moveMs,
      delayMs: cascadeDelay(i, trips.length, theme),
      easing: theme.arrive,
    }),
    trips,
  );
};

/** Less than this is a rounding difference between two measurements. */
const SUBPIXEL = 0.5;

const hasMoved = ({ from, box }: Moved<unknown>): boolean =>
  Math.hypot(from.left - box.left, from.top - box.top) >= SUBPIXEL;

/** Everything displaced slides from where it was to where it is, as one. */
const makeRoom = <T>(
  moved: readonly Moved<T>[],
  theme: MotionTheme,
): Step<T>[] =>
  map(
    ({ item, from, box }) => ({
      item,
      frames: [
        { translate: translate(from.left - box.left, from.top - box.top) },
        { translate: translate(0, 0) },
      ],
      ms: theme.moveMs,
      delayMs: 0,
      easing: theme.arrive,
    }),
    filter(hasMoved, moved),
  );

/** Slide out of a sibling's place, fading in. */
const fromSibling = (sibling: Box, box: Box): Passage => {
  const x = sibling.left - box.left;
  const y = sibling.top - box.top;
  return {
    distance: Math.hypot(x, y),
    frames: [
      { translate: translate(x, y), opacity: 0 },
      { translate: translate(0, 0), opacity: 1 },
    ],
  };
};

/** The same steps backwards: last in, first out, on the leaving curve. */
const backwards = <T>(
  steps: readonly Step<T>[],
  theme: MotionTheme,
): Step<T>[] => {
  const last = Math.max(0, ...map((s) => s.delayMs, steps));
  return map(
    (s) => ({
      ...s,
      frames: [...s.frames].reverse(),
      ms: theme.exitMs,
      delayMs: last - s.delayMs,
      easing: theme.depart,
    }),
    steps,
  );
};

// ── The nine verbs ────────────────────────────────────────────────────────

const together = () => 0;

const create: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...appear(subjects, theme, together),
];

const createIncrementally: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...appear(readingOrder(subjects), theme, (i) =>
    cascadeDelay(i, subjects.length, theme),
  ),
];

/** The siblings part first, then the new one appears in the gap. */
const insert: Recipe = ({ subjects, moved }, theme) => {
  const room = makeRoom(moved, theme);
  const wait = room.length > 0 ? theme.moveMs / 2 : 0;
  return [...room, ...appear(subjects, theme, () => wait)];
};

const emerge: Recipe = ({ subjects, origin, moved }, theme) => {
  if (!origin) return create({ subjects, moved }, theme);
  const doorway = doorwayInGroup(
    origin,
    map((s) => s.box, subjects),
  );
  return [
    ...makeRoom(moved, theme),
    ...travel(subjects, theme, (box) => passage(origin, box, doorway(box))),
  ];
};

const siblingsArrive: Recipe = ({ subjects, origin, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...(origin
    ? travel(subjects, theme, (box) => fromSibling(origin, box))
    : appear(subjects, theme, together)),
];

/** One dip in place, so that the eye lands on what changed. */
const cue = (theme: MotionTheme): Frame[] => [
  { opacity: theme.editDim, scale: 1 },
  { scale: theme.editPeak, offset: 0.4 },
  { opacity: 1, scale: 1 },
];

const edit: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...map(
    ({ item }) => ({
      item,
      frames: cue(theme),
      ms: theme.editMs,
      delayMs: 0,
      easing: theme.arrive,
    }),
    subjects,
  ),
];

const sort: Recipe = ({ moved }, theme) => makeRoom(moved, theme);

const remove: Recipe = ({ subjects, origin }, theme) =>
  backwards(emerge({ subjects, origin, moved: [] }, theme), theme);

const deleted: Recipe = ({ subjects }, theme) =>
  backwards(create({ subjects, moved: [] }, theme), theme);

const VERBS: Readonly<Record<Verb, Recipe>> = {
  create,
  createIncrementally,
  insert,
  emerge,
  siblingsArrive,
  edit,
  sort,
  remove,
  delete: deleted,
};

/** What a verb plays for a scene in a theme. Off, or nothing to move: []. */
export const recipe = <T>(
  verb: Verb,
  scene: Scene<T>,
  theme: MotionTheme,
): Step<T>[] => filter((s: Step<T>) => s.ms > 0, VERBS[verb](scene, theme));

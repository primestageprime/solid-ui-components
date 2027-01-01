// ============================================
// Motion recipes — one pure function per verb of the animation algebra.
//
//   recipe : (Scene of measured boxes, theme) → Step[]
//
// No DOM and no pixels: every distance is a difference between two measured
// boxes. Three laws hold, and recipes.test.ts checks them:
//   • shifting every box by a constant changes nothing;
//   • scaling every box by k scales every distance by k;
//   • remove is insert played backwards; delete goes nowhere: it sinks in place.
// ============================================
import { filter, map, some, sortBy } from "../fn";
import { sortWith } from "../fn/sortWith";
import { accentTint, type MotionTheme } from "./themes";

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
  /** The container it emerges from or returns to, or the source it comes from. */
  origin?: Box;
  /** The container itself, when its side can fade without hiding a subject. */
  originItem?: T;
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

/** A blur that grows with the element; none when the theme has none. */
const puff = (ratio: number, box: Box): [Frame, Frame] =>
  ratio > 0
    ? [{ filter: `blur(${px(box.height * ratio)})` }, { filter: "blur(0px)" }]
    : [{}, {}];

const pop = (theme: MotionTheme, box: Box): Frame[] => {
  const [blurred, sharp] = puff(theme.popBlur, box);
  return [
    { opacity: 0, scale: theme.popFrom, ...blurred },
    { opacity: 1, scale: 1, ...sharp },
  ];
};

/** Each subject appears where it rests, in the order given. */
const appear = <T>(
  subjects: readonly Placed<T>[],
  theme: MotionTheme,
  waitMs: (i: number) => number,
): Step<T>[] =>
  map(
    ({ item, box }, i) => ({
      item,
      frames: pop(theme, box),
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

/** From just behind the source's edge, fading in. Nothing is cut away. */
const fromSource = (source: Box, box: Box, doorway: Doorway): Passage => {
  const { distance, frames } = passage(source, box, doorway);
  const [start, rest] = frames;
  return {
    distance,
    frames: [
      { translate: start.translate, opacity: 0 },
      { translate: rest.translate, opacity: 1 },
    ],
  };
};

/** Where the mask is anchored, so that twice its length shows only solid. */
const FADE_ANCHOR: Record<Side, string> = {
  right: "left top",
  left: "right top",
  bottom: "left top",
  top: "left bottom",
};

/** One side of the container thins out while its children pass through it. */
const fadeSide = <T>(
  item: T,
  side: Side,
  ms: number,
  easing: string,
): Step<T> => {
  const shut = isHorizontal(side) ? "200% 100%" : "100% 200%";
  const open = "100% 100%";
  const frame = (maskSize: string, offset: number): Frame => ({
    maskImage: `linear-gradient(to ${side}, black 50%, transparent)`,
    maskRepeat: "no-repeat",
    maskPosition: FADE_ANCHOR[side],
    maskSize,
    offset,
  });
  return {
    item,
    frames: [frame(shut, 0), frame(open, 0.3), frame(open, 0.7), frame(shut, 1)],
    ms,
    delayMs: 0,
    easing,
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

const atOnce = () => 0;

const create: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...appear(subjects, theme, atOnce),
];

/** A part filling in from its left edge, at its own size. */
const fill = (): Frame[] => [
  { opacity: 1, clipPath: "inset(-100% 100% -100% -100%)" },
  { opacity: 1, clipPath: "inset(-100% -100% -100% -100%)" },
];

/** Parts fill in one after another, in reading order. */
const createIncrementally: Recipe = ({ subjects, moved }, theme) => {
  const gap = Math.min(
    theme.enterMs,
    theme.buildMs / Math.max(1, subjects.length - 1),
  );
  return [
    ...makeRoom(moved, theme),
    ...map(
      ({ item }, i) => ({
        item,
        frames: fill(),
        ms: theme.enterMs,
        delayMs: i * gap,
        easing: theme.arrive,
      }),
      readingOrder(subjects),
    ),
  ];
};

/** The siblings part first, then the thing slides in from its source. */
const insert: Recipe = ({ subjects, origin, moved }, theme) => {
  if (!origin) return create({ subjects, moved }, theme);
  const room = makeRoom(moved, theme);
  const wait = room.length > 0 ? theme.moveMs / 2 : 0;
  const doorway = doorwayInGroup(
    origin,
    map((s) => s.box, subjects),
  );
  const trips = travel(subjects, theme, (box) =>
    fromSource(origin, box, doorway(box)),
  );
  return [...room, ...map((s) => ({ ...s, delayMs: s.delayMs + wait }), trips)];
};

const emerge: Recipe = ({ subjects, origin, originItem, moved }, theme) => {
  if (!origin) return create({ subjects, moved }, theme);
  const boxes = map((s) => s.box, subjects);
  const doorway = doorwayInGroup(origin, boxes);
  const trips = travel(subjects, theme, (box) =>
    passage(origin, box, doorway(box)),
  );
  const fades = (): Step<NonNullable<typeof originItem>>[] => {
    if (originItem === undefined || originItem === null || boxes.length === 0)
      return [];
    const shared = doorwayOf(origin, around(boxes));
    const ms = theme.moveMs + Math.max(0, ...map((s) => s.delayMs, trips));
    return shared.outside
      ? [fadeSide(originItem, shared.side, ms, theme.arrive)]
      : [];
  };
  return [...makeRoom(moved, theme), ...fades(), ...trips];
};

/** Unrelated things, each from its own spot, a beat apart. */
const siblingsArrive: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...appear(subjects, theme, (i) => cascadeDelay(i, subjects.length, theme)),
];

/** A tint that comes and goes. Never any transparency: the thing did not leave. */
const highlight = (theme: MotionTheme): Frame[] => [
  { boxShadow: accentTint(0), scale: 1 },
  { boxShadow: accentTint(theme.tint), scale: theme.editPeak, offset: 0.3 },
  { boxShadow: accentTint(0), scale: 1 },
];

const edit: Recipe = ({ subjects, moved }, theme) => [
  ...makeRoom(moved, theme),
  ...map(
    ({ item }) => ({
      item,
      frames: highlight(theme),
      ms: theme.editMs,
      delayMs: 0,
      easing: theme.arrive,
    }),
    subjects,
  ),
];

const sort: Recipe = ({ moved }, theme) => makeRoom(moved, theme);

const remove: Recipe = ({ subjects, origin }, theme) =>
  backwards(insert({ subjects, origin, moved: [] }, theme), theme);

/** Nowhere to go: it sinks (or bursts) and fades where it is. */
const deleted: Recipe = ({ subjects }, theme) =>
  map(({ item, box }) => {
    const [blurred, sharp] = puff(theme.burstBlur, box);
    return {
      item,
      frames: [
        { opacity: 1, scale: 1, translate: translate(0, 0), ...sharp },
        {
          opacity: 0,
          scale: theme.burst,
          translate: translate(0, box.height * theme.sink),
          ...blurred,
        },
      ],
      ms: theme.exitMs,
      delayMs: 0,
      easing: theme.depart,
    };
  }, subjects);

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

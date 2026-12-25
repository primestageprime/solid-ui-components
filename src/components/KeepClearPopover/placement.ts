// WHERE A KEEP-CLEAR POPOVER STANDS. Pure.
//
// A chart hands this the boxes the popover must not cover (marks, lines,
// labels). Everything else is free ground.
//
//   1. Spots beside the anchor, inside the host box: 14, 70 and 140 px right
//      and left of it, at every 8 px down the box. A spot costs its distance
//      from the pointer plus its sideways offset.
//   2. The cheapest spot that covers nothing wins.
//   3. With none clear inside: just above the box, then just below it, as
//      long as the popover stays on screen.
//   4. With no room there either: the inside spot that covers least.
//
// Boxes are {x, y, w, h} in the host's own pixels (0,0 its top left).
import { filter, flatMap, map, pipe, sortBy, sum } from "../../fn";

export interface KeepClearRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface PopoverAsk {
  /** The anchor's x. */
  readonly bx: number;
  /** The pointer's y. */
  readonly py: number;
  /** The popover's measured size. */
  readonly tw: number;
  readonly th: number;
  /** The host box's size. */
  readonly bw: number;
  readonly bh: number;
  /** The screen's top and bottom edges in the box's pixels: an outside spot stays between them. */
  readonly top: number;
  readonly bottom: number;
}

export interface Spot extends KeepClearRect {
  /** Above or below the host box, not inside it. */
  readonly outside: boolean;
  /** Lower is nearer the pointer; an outside spot costs more than any inside one. */
  readonly cost: number;
}

export interface Placed extends Spot {
  /** False when every spot covered something and this one covers least. */
  readonly clear: boolean;
}

const EDGE = 4;
const OUTSIDE_GAP = 6;
const OUTSIDE_COST = 1e5;
/** Sideways offsets from the anchor, with what each adds to the cost. */
const OFFSETS: readonly (readonly [number, number])[] = [
  [14, 0],
  [70, 56],
  [140, 126],
];

/** The shared area of two rects. */
export const overlapOf = (a: KeepClearRect, b: KeepClearRect): number =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Every spot the popover may take: beside the anchor inside the box, then above and below the box. */
export const spotsOf = (ask: PopoverAsk): readonly Spot[] => {
  const { bx, py, tw, th, bw, bh } = ask;
  const rows = Math.max(0, Math.floor((bh - EDGE - th - EDGE) / 8) + 1);
  const columns = flatMap(
    ([off, dx]) => [
      { x: bx + off, dx },
      { x: bx - off - tw, dx },
    ],
    OFFSETS,
  );
  const inside = pipe(
    columns,
    filter((c) => c.x >= EDGE && c.x + tw <= bw - EDGE),
    flatMap(({ x, dx }) =>
      Array.from({ length: rows }, (_, i) => {
        const y = EDGE + i * 8;
        return {
          x,
          y,
          w: tw,
          h: th,
          outside: false,
          cost: Math.abs(y + th / 2 - py) + dx,
        };
      }),
    ),
  );
  const x = Math.min(
    Math.max(EDGE, bx - tw / 2),
    Math.max(EDGE, bw - tw - EDGE),
  );
  const outside = pipe(
    [-th - OUTSIDE_GAP, bh + OUTSIDE_GAP],
    map((y, n) => ({
      x,
      y,
      w: tw,
      h: th,
      outside: true,
      cost: OUTSIDE_COST + n,
    })),
    filter((s) => s.y >= ask.top && s.y + th <= ask.bottom),
  );
  return [...inside, ...outside];
};

/**
 * The spot the popover takes, or null when the box has room for none. Clear
 * of every block beats any overlap; among clear spots the cheapest wins;
 * among covered ones the least covered, then the cheapest.
 */
export const placePopover = (
  ask: PopoverAsk,
  blocks: readonly KeepClearRect[],
): Placed | null => {
  // `sortBy` keeps the order of equals: the first of the cheapest, of the least covered.
  const [best] = pipe(
    spotsOf(ask),
    map((spot) => ({ spot, hit: sum(map((b) => overlapOf(spot, b), blocks)) })),
    sortBy((s) => s.spot.cost),
    sortBy((s) => s.hit),
  );
  return best === undefined ? null : { ...best.spot, clear: best.hit === 0 };
};

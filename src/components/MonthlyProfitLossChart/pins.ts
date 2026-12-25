// THE CHART'S SEGMENT PINS. Pure.
//
// A pin stands on a month boundary: the centre of the month's first day, the
// lead chart's month tick (`./timeScale`). This module decides, from pixels
// and presses:
//
//   | Question                              | Function        |
//   |---------------------------------------|-----------------|
//   | which boundary does a click snap to?  | `snapMonthOf`   |
//   | is the pointer on a pin?              | `pinAtX`        |
//   | where does the ghost pin show?        | `ghostMonthOf`  |
//   | is this press a click, a drag, none?  | `intentOf`      |
//   | where may a dragged pin go?           | `dragTargetOf`  |
//
// What a pin means, and what moving one writes, is the page's.
//
// THE NEIGHBOUR RULE: a pin never lands on another pin and never passes one.
// It stops one month short of its neighbour. So two pins never share a month,
// the pins' order and numbers never change during a drag, and a drag cannot
// delete or merge a pin.
//
// Months are `YYYY-MM`, which order as text.
import { filter, sortBy } from "../../fn";

/** A month boundary and where it stands, in the chart's own pixels. */
export interface Boundary {
  readonly month: string;
  readonly x: number;
}

/** How far a mouse may be from a pin's line and still be on it; a finger gets more. */
export const PIN_GRAB = { mouse: 6, touch: 12 } as const;
/** A press that moves no further than this is a click. */
export const DRAG_THRESHOLD = 4;
/** How long a finger rests on a pin before it picks the pin up. */
export const LONG_PRESS_MS = 350;

/** The month whose boundary is nearest `x`; exactly between two, the earlier. */
export const snapMonthOf = (
  x: number,
  boundaries: readonly Boundary[],
): string | null =>
  sortBy((b) => Math.abs(b.x - x), boundaries)[0]?.month ?? null;

/** The pin within `grab` px of `x` (the nearest, when two are that close), or none. */
export const pinAtX = (
  x: number,
  pins: readonly string[],
  boundaries: readonly Boundary[],
  grab: number,
): string | null => {
  const near = filter(
    (b) => pins.includes(b.month) && Math.abs(b.x - x) <= grab,
    boundaries,
  );
  return snapMonthOf(x, near);
};

/**
 * Where the ghost pin shows: the boundary a click at `x` would add a pin at.
 * None while the pointer is off the plot (`x` null), on an existing pin, or
 * where the click would land on a month that already has one.
 */
export const ghostMonthOf = (
  x: number | null,
  pins: readonly string[],
  boundaries: readonly Boundary[],
  grab: number,
): string | null => {
  if (x === null || pinAtX(x, pins, boundaries, grab) !== null) return null;
  const month = snapMonthOf(x, boundaries);
  return month === null || pins.includes(month) ? null : month;
};

/** Where a press began. */
export interface Press {
  /** The pin under the press, or null on empty plot. */
  readonly pin: string | null;
  readonly x: number;
  readonly y: number;
  /** A finger, not a mouse or pen. */
  readonly touch: boolean;
  /** A finger has rested on the pin for `LONG_PRESS_MS` without moving. */
  readonly held: boolean;
}

export type Intent =
  | { readonly kind: "pending" }
  /** A click on empty plot: add a pin where the ghost showed. */
  | { readonly kind: "add" }
  /** A click on a pin. */
  | { readonly kind: "select"; readonly pin: string }
  | { readonly kind: "drag"; readonly pin: string }
  /** A press that moved without picking a pin up: it adds nothing and moves nothing. */
  | { readonly kind: "none" };

/**
 * What a press means, given where the pointer is now and whether it has been
 * released.
 *
 *   | Moved              | Began on a pin                       | Began on empty plot |
 *   |--------------------|--------------------------------------|---------------------|
 *   | within the threshold, released | select the pin           | add a pin           |
 *   | within the threshold, down     | pending                  | pending             |
 *   | past the threshold | drag the pin (a finger: only after   | none: A DRAG NEVER  |
 *   |                    | a long press; before it, none)       | ADDS A PIN          |
 */
export const intentOf = (
  press: Press,
  now: { readonly x: number; readonly y: number },
  released: boolean,
): Intent => {
  const moved = Math.hypot(now.x - press.x, now.y - press.y) > DRAG_THRESHOLD;
  if (moved)
    return press.pin !== null && (!press.touch || press.held)
      ? { kind: "drag", pin: press.pin }
      : { kind: "none" };
  if (!released) return { kind: "pending" };
  return press.pin === null
    ? { kind: "add" }
    : { kind: "select", pin: press.pin };
};

/**
 * Where a dragged pin goes when the pointer snaps to `wanted`: `wanted`
 * itself while it lies strictly between the pin's neighbours, else one month
 * short of the neighbour in the way. The first pin may run to the chart's
 * first month and the last to its last. A pin boxed in on both sides, or one
 * that is not among `pins`, stays.
 *
 * @param months The months the chart draws, in order.
 */
export const dragTargetOf = (
  pin: string,
  wanted: string,
  pins: readonly string[],
  months: readonly string[],
): string => {
  const sorted = sortBy((pin) => pin, pins);
  const at = sorted.indexOf(pin);
  if (at === -1 || months.length === 0) return pin;
  const before = sorted[at - 1];
  const after = sorted[at + 1];
  const afterAt = after === undefined ? -1 : months.indexOf(after);
  const lowest = before === undefined ? 0 : months.indexOf(before) + 1;
  const highest = afterAt === -1 ? months.length - 1 : afterAt - 1;
  if (lowest > highest) return pin;
  const low = months[lowest] as string;
  const high = months[highest] as string;
  if (wanted <= low) return low;
  if (wanted >= high) return high;
  return months.includes(wanted) ? wanted : pin;
};

// The row window — which rows to draw, as PURE data. No SolidJS, no DOM:
// ./createRowWindow reads the page and feeds this module numbers.
//
// A long list draws only the rows near the visible part. A drawn row carries
// the height of the undrawn rows beside it as a gap, so the scrollbar keeps its
// length and a drawn row keeps its place.
import { every, filter, map, mean } from "../../fn";

/** A vertical stretch, in px. */
export interface Span {
  readonly top: number;
  readonly bottom: number;
}

export const intersect = (a: Span, b: Span): Span => {
  const top = Math.max(a.top, b.top);
  return { top, bottom: Math.max(top, Math.min(a.bottom, b.bottom)) };
};

/** The span plus its own height above and below: rows drawn ahead of a scroll. */
export const withOverscan = ({ top, bottom }: Span): Span => ({
  top: top - (bottom - top),
  bottom: bottom + (bottom - top),
});

/** One drawn row. */
export interface RowSlot {
  /** Its index in the leaf. */
  readonly index: number;
  /** The height of the undrawn rows between it and the drawn row above. */
  readonly gapBefore: number;
  /** The height of the undrawn rows after it. Only the last drawn row has one. */
  readonly gapAfter: number;
}

export const everyRow = (rowKeys: readonly string[]): readonly RowSlot[] =>
  map((_, index) => ({ index, gapBefore: 0, gapAfter: 0 }), rowKeys);

export interface WindowInput {
  readonly rowKeys: readonly string[];
  /** Measured row heights. A row not measured yet counts as `estimate`. */
  readonly heights: ReadonlyMap<string, number>;
  readonly estimate: number;
  /** The part of the leaf to draw, from the leaf's own top. Undefined until
   *  the leaf is measured. */
  readonly view: Span | undefined;
  /** Rows to draw wherever they are (the tab stop, the row to scroll to). */
  readonly pinned: ReadonlySet<string>;
}

/** The rows to draw. The first row is always one of them, so a listbox is
 *  never without an option. (The accumulator is local; the function is pure.) */
export const windowRows = ({
  rowKeys,
  heights,
  estimate,
  view,
  pinned,
}: WindowInput): readonly RowSlot[] => {
  const rows: RowSlot[] = [];
  let top = 0;
  let gap = 0;
  for (const [index, key] of rowKeys.entries()) {
    const bottom = top + (heights.get(key) ?? estimate);
    const inView = view != null && bottom > view.top && top < view.bottom;
    if (index === 0 || inView || pinned.has(key)) {
      rows.push({ index, gapBefore: gap, gapAfter: 0 });
      gap = 0;
    } else gap += bottom - top;
    top = bottom;
  }
  const last = rows.at(-1);
  return last ? [...rows.slice(0, -1), { ...last, gapAfter: gap }] : rows;
};

const sameSlot = (a: RowSlot, b: RowSlot | undefined): boolean =>
  b != null &&
  a.index === b.index &&
  a.gapBefore === b.gapBefore &&
  a.gapAfter === b.gapAfter;

/** True when both draw the same rows, with the same gaps, in the same leaves. */
export const sameSlots = (
  a: ReadonlyMap<string, readonly RowSlot[]>,
  b: ReadonlyMap<string, readonly RowSlot[]>,
): boolean =>
  a.size === b.size &&
  every(
    ([key, slots]) => {
      const other = b.get(key);
      return (
        other != null &&
        other.length === slots.length &&
        every((slot, i) => sameSlot(slot, other[i]), slots)
      );
    },
    [...a],
  );

/** One look at the page. */
export interface Reading {
  readonly width: number;
  /** Leaf key → the part of that leaf to draw. */
  readonly views: ReadonlyMap<string, Span>;
  /** Row key → height, drawn rows only. */
  readonly heights: ReadonlyMap<string, number>;
}
export interface Geometry extends Reading {
  readonly estimate: number;
}

/** Before the first reading. The estimate is taller than a real row on purpose:
 *  a list that is too short for one layout makes the browser pull the scroll
 *  position up, and a list that is too tall does not. */
export const UNMEASURED: Geometry = {
  width: 0,
  views: new Map(),
  heights: new Map(),
  estimate: 200,
};

/** The estimate settles after this many rows, so gaps stop changing. */
const SAMPLE = 30;
/** Layout is exact to 1/64 px; less than this is a rounding error. */
const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.05;

const sameViews = (
  a: ReadonlyMap<string, Span>,
  b: ReadonlyMap<string, Span>,
): boolean =>
  a.size === b.size &&
  every(
    ([key, span]) => {
      const other = b.get(key);
      return (
        other != null &&
        near(span.top, other.top) &&
        near(span.bottom, other.bottom)
      );
    },
    [...a],
  );

/** Add a reading to what is known. Returns `prev` itself when nothing changed.
 *  A new width, or a new height for every row seen before (a theme change),
 *  makes the remembered heights wrong, so they are dropped. */
export const addReading = (prev: Geometry, next: Reading): Geometry => {
  const known = filter(([key]) => prev.heights.has(key), [...next.heights]);
  const changed = filter(
    ([key, height]) => !near(height, prev.heights.get(key) ?? Number.NaN),
    [...next.heights],
  );
  const stale =
    next.width !== prev.width ||
    (known.length > 0 &&
      every(
        ([key, height]) => !near(height, prev.heights.get(key) as number),
        known,
      ));
  const views = sameViews(prev.views, next.views) ? prev.views : next.views;
  if (!stale && changed.length === 0)
    return views === prev.views ? prev : { ...prev, views };
  const base = stale ? new Map<string, number>() : prev.heights;
  const heights = new Map([...base, ...next.heights]);
  const estimate =
    heights.size > 0 && base.size < SAMPLE
      ? mean([...heights.values()])
      : prev.estimate;
  return { width: next.width, views, heights, estimate };
};

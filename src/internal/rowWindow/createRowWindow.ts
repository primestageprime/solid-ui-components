// The row window — the one place that reads the page for ./rowWindow. Shared by
// GroupedBucketQueue and the data tables.
//
// It works in any scroller: the list itself, a box inside or around it, or the
// page. The visible part is the window cut down by every box that clips the
// list, and one captured `scroll` listener hears all of them. Printing draws
// every row.
import {
  type Accessor,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  untrack,
} from "solid-js";
import { isServer } from "solid-js/web";
import { filter, find, flatMap, map, sum } from "../../fn";
import { observeSize } from "../dom/observeSize";
import {
  UNMEASURED,
  addReading,
  everyRow,
  intersect,
  sameSlots,
  windowRows,
  withOverscan,
  type Geometry,
  type Reading,
  type RowSlot,
  type Span,
} from "./rowWindow";

/** A list of this many rows or fewer draws them all. */
export const DRAW_ALL_UP_TO = 100;

/** The most draws measured in a row before the page next moves. A list
 *  settles in three or four. One whose row heights depend on which rows are
 *  drawn (a table that re-wraps for a wide cell) never does, and stops here. */
const SETTLE = 8;

/** How a list marks its parts on the page. */
export interface RowDom {
  /** Each leaf's body: the box that holds its drawn rows and their gaps. */
  bodies: (root: HTMLElement) => readonly (readonly [string, HTMLElement])[];
  /** The drawn rows, each with its key. */
  rows: (root: HTMLElement) => readonly (readonly [string, HTMLElement])[];
  heightOf: (row: HTMLElement) => number;
}

/** No ResizeObserver means no layout to measure (jsdom), so every row draws. */
const canMeasure = () => isServer || typeof ResizeObserver !== "undefined";

/** What the last list in a scroller measured. A caller that builds a new queue
 *  for each new list (QuickFilter's children do) then keeps its scroll place
 *  when rows differ in height. */
const lastIn = new WeakMap<Element, Geometry>();

const parents = (el: Element | null): Element[] =>
  el === null ? [] : [el, ...parents(el.parentElement)];

/** Boxes that clip the list, itself first. Not <body> or <html>: their
 *  overflow belongs to the window. */
const clippersOf = (root: Element): Element[] =>
  filter(
    (el: Element) =>
      el !== document.body &&
      el !== document.documentElement &&
      getComputedStyle(el).overflowY !== "visible",
    parents(root),
  );

const read = (
  dom: RowDom,
  root: HTMLElement,
  clippers: readonly Element[],
): Reading => {
  const clip = clippers.reduce<Span>(
    (span, el) => intersect(span, el.getBoundingClientRect()),
    { top: 0, bottom: window.innerHeight },
  );
  const seen = withOverscan(clip);
  return {
    width: root.clientWidth,
    views: new Map(
      map(([key, body]: readonly [string, HTMLElement]) => {
        const { top } = body.getBoundingClientRect();
        return [
          key,
          { top: seen.top - top, bottom: seen.bottom - top },
        ] as const;
      }, dom.bodies(root)),
    ),
    heights: new Map(
      flatMap(([key, row]: readonly [string, HTMLElement]) => {
        const height = dom.heightOf(row);
        return height > 0 ? [[key, height] as const] : [];
      }, dom.rows(root)),
    ),
  };
};

export interface LeafRows {
  /** The leaf's key, as `RowDom.bodies` reports it. */
  readonly key: string;
  readonly rowKeys: readonly string[];
}

export interface RowWindow {
  /** True when the list is long enough that some rows may not be drawn. */
  windowed: Accessor<boolean>;
  slotsIn: (leafKey: string) => readonly RowSlot[];
}

const NO_ROWS: readonly RowSlot[] = [];

export function createRowWindow(deps: {
  root: () => HTMLElement | undefined;
  dom: RowDom;
  /** Called on a scroll, before the rows change. */
  beforeMove?: () => void;
  /** Called after each draw, before its rows are measured. */
  afterDraw?: () => void;
  /** The open leaves, top to bottom. */
  leaves: Accessor<readonly LeafRows[]>;
  /** Rows to draw wherever they are. */
  pinned: Accessor<ReadonlySet<string>>;
}): RowWindow {
  const [geometry, setGeometry] = createSignal<Geometry>(UNMEASURED);
  const [printing, setPrinting] = createSignal(false);
  onMount(() => {
    const start = () => setPrinting(true);
    const stop = () => setPrinting(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", stop);
    onCleanup(() => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", stop);
    });
  });
  const windowed = createMemo(
    () =>
      !printing() &&
      canMeasure() &&
      sum(map((l: LeafRows) => l.rowKeys.length, deps.leaves())) >
        DRAW_ALL_UP_TO,
  );
  const slotsOf = ({ key, rowKeys }: LeafRows): readonly RowSlot[] =>
    windowed()
      ? windowRows({
          rowKeys,
          heights: geometry().heights,
          estimate: geometry().estimate,
          view: geometry().views.get(key),
          pinned: deps.pinned(),
        })
      : everyRow(rowKeys);
  // A scroll that keeps the same rows and gaps changes nothing on the page.
  const slots = createMemo<ReadonlyMap<string, readonly RowSlot[]>>(
    () =>
      new Map(map((l: LeafRows) => [l.key, slotsOf(l)] as const, deps.leaves())),
    new Map(),
    { equals: sameSlots },
  );

  // Draws measured since the page last moved.
  let draws = 0;
  // Styles are slow to read on each scroll, so the list is kept until a resize.
  let clippers: readonly Element[] | undefined;
  const clippersFor = (root: Element) => (clippers ??= clippersOf(root));
  const outerScroller = (root: Element): Element =>
    find((el: Element) => el !== root, clippersFor(root)) ??
    document.documentElement;
  const measure = () => {
    const root = deps.root();
    if (!root) return;
    const next = addReading(
      untrack(geometry),
      read(deps.dom, root, clippersFor(root)),
    );
    lastIn.set(outerScroller(root), next);
    setGeometry(next);
  };

  createEffect(() => {
    const root = deps.root();
    if (!windowed() || !root) return;
    const remeasure = () => {
      clippers = undefined;
      draws = 0;
      measure();
    };
    const onScroll = (e: Event) => {
      if (!(e.target instanceof Node && e.target.contains(root))) return;
      deps.beforeMove?.();
      draws = 0;
      measure();
    };
    const last = lastIn.get(outerScroller(root));
    if (last && untrack(geometry) === UNMEASURED) setGeometry(last);
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", remeasure);
    onCleanup(() => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", remeasure);
    });
    // Also each leaf's body: a row that changes height changes its body, and
    // changes the list's own box only when the list is not the scroller.
    createEffect(() => {
      deps.leaves();
      const watched = [
        root,
        ...clippersFor(root),
        ...map(([, body]: readonly [string, HTMLElement]) => body, deps.dom.bodies(root)),
      ];
      const stops = map((el: Element) => observeSize(el, remeasure), watched);
      onCleanup(() => {
        for (const stop of stops) stop();
      });
    });
  });

  // After each draw, before the paint: measure the rows that are new. It ends
  // when `addReading` finds nothing new, or at SETTLE draws.
  createEffect(() => {
    slots();
    if (!windowed() || draws >= SETTLE) return;
    draws += 1;
    deps.afterDraw?.();
    measure();
  });

  return { windowed, slotsIn: (leafKey) => slots().get(leafKey) ?? NO_ROWS };
}

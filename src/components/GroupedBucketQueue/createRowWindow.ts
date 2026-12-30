// GroupedBucketQueue — the one place that reads the page for ./rowWindow.
//
// It works in any scroller: the queue itself, a box around it, or the page.
// The visible part is the window cut down by every box that clips the queue,
// and one captured `scroll` listener hears all of them.
import { trackedEffect } from "../../internal/solid-compat";
import { type Accessor, createMemo, untrack } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { isServer } from "@solidjs/web";
import { filter, find, flatMap, map, sum } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import {
  UNMEASURED,
  addReading,
  everyRow,
  intersect,
  windowRows,
  withOverscan,
  type Geometry,
  type Reading,
  type RowSlot,
  type Span,
} from "./rowWindow";

/** A list of this many rows or fewer draws them all. */
const DRAW_ALL_UP_TO = 100;

/** No ResizeObserver means no layout to measure (jsdom), so every row draws. */
const canMeasure = () => isServer || typeof ResizeObserver !== "undefined";

/** What the last queue in a scroller measured. A caller that builds a new queue
 *  for each new list (QuickFilter's children do) then keeps its scroll place
 *  when rows differ in height. */
const lastIn = new WeakMap<Element, Geometry>();

const parents = (el: Element | null): Element[] =>
  el === null ? [] : [el, ...parents(el.parentElement)];

/** Boxes that clip the queue, itself first. Not <body> or <html>: their
 *  overflow belongs to the window. */
const clippersOf = (root: Element): Element[] =>
  filter(
    (el: Element) =>
      el !== document.body &&
      el !== document.documentElement &&
      getComputedStyle(el).overflowY !== "visible",
    parents(root),
  );

const read = (root: HTMLElement, clippers: readonly Element[]): Reading => {
  const clip = clippers.reduce<Span>(
    (span, el) => intersect(span, el.getBoundingClientRect()),
    { top: 0, bottom: window.innerHeight },
  );
  const seen = withOverscan(clip);
  const bodies = [...root.querySelectorAll<HTMLElement>("[data-gbq-body]")];
  const rows = [...root.querySelectorAll<HTMLElement>("[data-gbq-key]")];
  return {
    width: root.clientWidth,
    views: new Map(
      map((body: HTMLElement) => {
        const { top } = body.getBoundingClientRect();
        return [
          body.dataset.gbqBody as string,
          { top: seen.top - top, bottom: seen.bottom - top },
        ] as const;
      }, bodies),
    ),
    // The used height keeps its fraction, which `offsetHeight` rounds away.
    heights: new Map(
      flatMap((row: HTMLElement) => {
        const height = Number.parseFloat(getComputedStyle(row).height);
        return height > 0
          ? [[row.dataset.gbqKey as string, height] as const]
          : [];
      }, rows),
    ),
  };
};

export interface LeafRows {
  /** The leaf's header key; its body carries it as `data-gbq-body`. */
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
  /** The open leaves, top to bottom. */
  leaves: Accessor<readonly LeafRows[]>;
  /** Rows to draw wherever they are. */
  pinned: Accessor<ReadonlySet<string>>;
}): RowWindow {
  const [geometry, setGeometry] = createSignal<Geometry>(UNMEASURED);
  const windowed = createMemo(
    () =>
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
  const slots = createMemo<ReadonlyMap<string, readonly RowSlot[]>>(
    () =>
      new Map(map((l: LeafRows) => [l.key, slotsOf(l)] as const, deps.leaves())),
  );

  // Styles are slow to read on each scroll, so the list is kept until a resize.
  let clippers: readonly Element[] | undefined;
  const clippersFor = (root: Element) => (clippers ??= clippersOf(root));
  const outerScroller = (root: Element): Element =>
    find((el: Element) => el !== root, clippersFor(root)) ??
    document.documentElement;
  const measure = () => {
    const root = deps.root();
    if (!root) return;
    const next = addReading(untrack(geometry), read(root, clippersFor(root)));
    lastIn.set(outerScroller(root), next);
    setGeometry(next);
  };

  trackedEffect(() => {
    const root = deps.root();
    if (!windowed() || !root) return;
    const remeasure = () => {
      clippers = undefined;
      measure();
    };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && e.target.contains(root)) measure();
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
    // changes the queue's own box only when the queue is not the scroller.
    trackedEffect(() => {
      deps.leaves();
      const watched = [
        root,
        ...clippersFor(root),
        ...root.querySelectorAll("[data-gbq-body]"),
      ];
      const stops = map((el: Element) => observeSize(el, remeasure), watched);
      return () => {
        for (const stop of stops) stop();
      };
    });
  });

  // After each draw, before the paint: measure the rows that are new. It ends
  // because `addReading` returns the same object once nothing is new.
  trackedEffect(() => {
    slots();
    if (windowed()) measure();
  });

  return { windowed, slotsIn: (leafKey) => slots().get(leafKey) ?? NO_ROWS };
}

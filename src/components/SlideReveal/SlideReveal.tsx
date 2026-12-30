import { untrack } from "solid-js";
// ============================================
// SlideReveal — Atomic (Depth 1)
// Tags: shows:panel, shows:button, does:reveal, does:animate, data:boolean, role:inline
// Owns CSS (SlideReveal.css), no component imports.
// Slides its children in and out HORIZONTALLY: its box grows from zero to
// the children's own width (a 0fr ↔ 1fr grid column, nothing measured in JS)
// while they fade, in 180ms; instant under `prefers-reduced-motion`. Because
// the BOX grows, a frame drawn around it grows with it — DirtyComboBox's
// combo border widens as its save segment slides out.
//
// THE RULE (Peter, 2026-09-24): an animation must hold enough space that it
// never shifts the layout of other components — and hold it INVISIBLY, with
// an outer element, so the visible thing has no blank padding. SlideReveal's
// own box moves whatever follows it INSIDE its container, so the container
// must reserve its widest state: wrap it in `ReservedWidth` (outer, invisible)
// and the animation happens inside that reservation. (A clip-only version
// that always held its own width kept neighbours still but left a blank area
// inside the frame — the "padding on the right" Peter rejected.)
//
// The children stay MOUNTED while collapsed, marked `inert` + `aria-hidden`,
// so a hidden button can be neither tabbed to nor clicked.
//
// SETTLED, IT CLIPS NOTHING (the payroll change marks, owner 2026-12-03: "a
// card never clips its badges, except a group card while it rolls its roles
// in or out"). The inner box clips only while it slides. A slide's length
// after it opens, the box takes `--settled` and its children may draw past
// its sides (a change frame 1px past a column, a badge).
//
// ONE AFTER ANOTHER (`order`, the group open animation, owner 2026-12-03):
// reveals that are siblings in one parent and each carry an `order` open in
// turn. Each one waits `order × step` before it opens, and its children
// also slide in from 28px to the left. The step is 80ms, less when there
// are many, so the last one starts at most 400ms after the first
// (`staggerStepMs`). The siblings that carry an `order` are counted in the
// page when the reveal opens. Closing has no wait. Under
// `prefers-reduced-motion` there is no wait and no slide. A reveal is
// settled only after its wait AND its slide.
// ============================================
import { effectOn, attrValue } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { filter, length, map } from "../../fn";
import "./SlideReveal.css";

export interface SlideRevealProps {
  /** Slid out to full width when true; collapsed to nothing when false. */
  when: boolean;
  /**
   * Its place (0, 1, 2…) among sibling reveals that open one after another.
   * It opens `order × staggerStepMs(n)` ms after the first, where n is the
   * number of siblings in its parent that carry an `order`, and its children
   * slide in from the left. Leave it out for a reveal that opens at once.
   */
  order?: number;
  children: JSX.Element;
}

/** The slide's length in ms: the transition in SlideReveal.css. */
export const SLIDE_REVEAL_MS = 180;

/** The wait between two reveals that open in turn, at most. */
export const STAGGER_STEP_MS = 80;

/** The wait before the LAST of a run of reveals opens, at most. */
export const STAGGER_TOTAL_MS = 400;

/**
 * The wait between two of `count` reveals that open in turn: 80ms, or less
 * so that the last one starts at most 400ms after the first.
 */
export const staggerStepMs = (count: number): number =>
  count < 2
    ? 0
    : Math.min(STAGGER_STEP_MS, Math.floor(STAGGER_TOTAL_MS / (count - 1)));

/** The wait before the reveal at `order` of `count` opens, in ms. */
export const staggerDelayMs = (order: number, count: number): number =>
  order * staggerStepMs(count);

const reducedMotion = (): boolean =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The attribute that marks a reveal with an `order`. */
const ORDER_ATTR = "data-slide-order";

/** The number of reveals with an `order` among `el` and its siblings. */
const orderedSiblings = (el: Element): number => {
  const parent = el.parentElement;
  if (parent === null) return 1;
  const ordered = filter(
    (c: Element) => c.hasAttribute(ORDER_ATTR),
    Array.from(parent.children),
  );
  return length(ordered);
};

/**
 * How long, in ms, until every OPEN reveal with an `order` under `root` has
 * finished its slide: the last one's wait plus the slide. 0 when there is
 * none, or under reduced motion. For a parent that must not take its next
 * step until a run of reveals is in (DialCardStrip).
 */
export const openStaggerMs = (root: ParentNode): number => {
  if (reducedMotion()) return 0;
  const open = Array.from(
    root.querySelectorAll(`.sui-slide-reveal--open[${ORDER_ATTR}]`),
  );
  const ends = map(
    (el: Element) =>
      staggerDelayMs(Number(el.getAttribute(ORDER_ATTR)), orderedSiblings(el)) +
      SLIDE_REVEAL_MS,
    open,
  );
  return Math.max(0, ...ends);
};

export const SlideReveal: Component<SlideRevealProps> = (props) => {
  let root: HTMLSpanElement | undefined;
  /** Open, and the slide is over: nothing is clipped. Open at mount is settled. */
  const [settled, setSettled] = createSignal(untrack(() => props.when));
  /** The wait before this reveal opens, in ms: read as it opens. */
  const [delay, setDelay] = createSignal(0);
  const delayNow = (): number =>
    props.order === undefined || root === undefined || reducedMotion()
      ? 0
      : staggerDelayMs(props.order, orderedSiblings(root));
  effectOn(() => props.when,
      (when) => {
        setSettled(false);
        if (!when) return;
        const wait = delayNow();
        setDelay(wait);
        const timer = setTimeout(() => setSettled(true), wait + SLIDE_REVEAL_MS);
        onCleanup(() => clearTimeout(timer));
      },
      { defer: true },
    );
  const classes = (): string =>
    [
      "sui-slide-reveal",
      ...(props.order === undefined ? [] : ["sui-slide-reveal--slide"]),
      ...(props.when ? ["sui-slide-reveal--open"] : []),
      ...(props.when && settled() ? ["sui-slide-reveal--settled"] : []),
    ].join(" ");
  return (
    <span
      ref={ownedRef((el) => (root = el))}
      class={classes()}
      data-slide-order={attrValue(props.order)}
      style={
        props.when && delay() > 0
          ? { "--sui-slide-reveal-delay": `${delay()}ms` }
          : undefined
      }
      // Solid sets `inert` as the DOM PROPERTY, so `false` genuinely un-inerts.
      inert={!props.when}
      aria-hidden={attrValue(props.when ? undefined : "true")}
    >
      <span class="sui-slide-reveal__inner">{props.children}</span>
    </span>
  );
};

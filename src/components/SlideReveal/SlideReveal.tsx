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
// ============================================
import {
  type Component,
  type JSX,
  createEffect,
  createSignal,
  on,
  onCleanup,
} from "solid-js";
import "./SlideReveal.css";

export interface SlideRevealProps {
  /** Slid out to full width when true; collapsed to nothing when false. */
  when: boolean;
  children: JSX.Element;
}

/** The slide's length in ms: the transition in SlideReveal.css. */
export const SLIDE_REVEAL_MS = 180;

export const SlideReveal: Component<SlideRevealProps> = (props) => {
  /** Open, and the slide is over: nothing is clipped. Open at mount is settled. */
  const [settled, setSettled] = createSignal(props.when);
  createEffect(
    on(
      () => props.when,
      (when) => {
        setSettled(false);
        if (!when) return;
        const timer = setTimeout(() => setSettled(true), SLIDE_REVEAL_MS);
        onCleanup(() => clearTimeout(timer));
      },
      { defer: true },
    ),
  );
  const classes = (): string =>
    [
      "sui-slide-reveal",
      ...(props.when ? ["sui-slide-reveal--open"] : []),
      ...(props.when && settled() ? ["sui-slide-reveal--settled"] : []),
    ].join(" ");
  return (
    <span
      class={classes()}
      // Solid sets `inert` as the DOM PROPERTY, so `false` genuinely un-inerts.
      inert={!props.when}
      aria-hidden={props.when ? undefined : "true"}
    >
      <span class="sui-slide-reveal__inner">{props.children}</span>
    </span>
  );
};

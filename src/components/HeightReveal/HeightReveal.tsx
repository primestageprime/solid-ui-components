import { untrack } from "solid-js";
// ============================================
// HeightReveal — Atomic (Depth 1)
// Tags: shows:panel, does:collapse, does:animate, data:boolean, role:container
// Owns CSS (HeightReveal.css), no component imports.
// Slides its children open and shut VERTICALLY: its box grows from zero to
// the children's height (a 0fr ↔ 1fr grid row, nothing measured in JS) while
// they fade, in the theme's `--sui-duration-reveal` (0ms under
// `prefers-reduced-motion`, so instant). In a parent of
// definite height it takes the free space instead. ChartFrame's collapsible
// body is the first user (owner, 2026-10-14).
//
// Unlike SlideReveal, the children UNMOUNT when the box is shut: a hidden
// chart costs layout and paint for nothing. The `keepMounted` Override
// (the `Collapsible` variant) keeps them mounted instead, so a draft in a
// reply box survives a collapse; shut, they are `visibility: hidden` as well
// as inert, so the tab order and assistive tech skip them. The unmount waits for the close
// to finish (`revealDurationMs`, the token read from the box), so the children
// shrink out of view instead of vanishing first. Under reduced motion the
// token is 0ms and they unmount at once. While the box closes, it is `inert`
// and `aria-hidden`.
//
// While the box moves, the children keep the height they had open (owner,
// 2026-10-15): the box clips them like a curtain. Without the hold, a child
// that fills its box (a chart) redraws shorter on every frame and squashes.
// A ResizeObserver records that height while the box is open and at rest;
// the close holds it and the next open reuses it. A first open has no height
// to reuse, so it does not hold. The record is taken BEFORE the close, not
// at it: a parent that shrinks in the same update (a fill ChartFrame drops
// to its header's height) leaves a filling child no height to measure.
// ============================================
import { effectOn, attrValue, onMount } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { parseCssTimeMs } from "../../internal/style/cssTime";
import "./HeightReveal.css";

/** The motion token every reveal reads; the themes declare it. */
export const REVEAL_DURATION_TOKEN = "--sui-duration-reveal";

/**
 * The open and close time when no theme is loaded (jsdom, a consumer without
 * a SUI theme). With a theme the token wins: see `revealDurationMs`.
 */
export const HEIGHT_REVEAL_MS = 180;

/**
 * The reveal duration in force on `el` (default: the document root), read
 * from `--sui-duration-reveal`. 0 under `prefers-reduced-motion`, because the
 * themes zero the token there. `HEIGHT_REVEAL_MS` when the token is absent.
 */
export function revealDurationMs(el?: Element | null): number {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return HEIGHT_REVEAL_MS;
  }
  const target = el ?? document.documentElement;
  const value = window.getComputedStyle(target).getPropertyValue(REVEAL_DURATION_TOKEN);
  return parseCssTimeMs(value, HEIGHT_REVEAL_MS);
}

export interface HeightRevealDataProps {
  /** Open to full height when true; shut to nothing when false. */
  when: boolean;
  children: JSX.Element;
}

export interface HeightRevealOverrides {
  /**
   * Keep the children mounted while shut (default false: they unmount when
   * the close ends). Shut children are `inert`, `aria-hidden` and
   * `visibility: hidden`, so keyboard focus cannot enter them.
   */
  keepMounted?: boolean;
}

/** @deprecated Use `HeightRevealDataProps`; kept for consumers' type imports. */
export type HeightRevealProps = HeightRevealDataProps;

/** Factory: a reveal pre-configured with its Overrides. */
export function createHeightReveal(
  overrides: HeightRevealOverrides = {},
): Component<HeightRevealDataProps> {
  const keepMounted = overrides.keepMounted === true;
  const rootClass = keepMounted
    ? "sui-height-reveal sui-height-reveal--kept"
    : "sui-height-reveal";
  return (props) => {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [mounted, setMounted] = createSignal(untrack(() => props.when));
  const [held, setHeld] = createSignal<number | null>(null);
  let box: HTMLDivElement | undefined;
  let content: HTMLDivElement | undefined;
  let openHeight = 0;
  const recordOpenHeight = () => {
    if (props.when && held() === null && content && content.offsetHeight > 0) {
      openHeight = content.offsetHeight;
    }
  };
  onMount(() => {
    recordOpenHeight();
    if (typeof ResizeObserver === "undefined" || !content) return;
    const observer = new ResizeObserver(recordOpenHeight);
    observer.observe(content);
    onCleanup(() => observer.disconnect());
  });
  effectOn(() => props.when,
      (open) => {
        const duration = reducedMotion() ? 0 : revealDurationMs(box);
        if (duration === 0) {
          setHeld(null);
          setMounted(open);
          return;
        }
        if (open) {
          setMounted(true);
          if (openHeight > 0) setHeld(openHeight);
          const timer = setTimeout(() => setHeld(null), duration);
          onCleanup(() => clearTimeout(timer));
          return;
        }
        // A close that interrupts an open keeps the held height. Otherwise
        // the recorded open height wins over a read now, which may already
        // see the closed layout.
        const measured = held() ?? (openHeight || content?.offsetHeight || 0);
        if (measured > 0) {
          openHeight = measured;
          setHeld(measured);
        }
        const timer = setTimeout(() => setMounted(false), duration);
        onCleanup(() => clearTimeout(timer));
      },
      { defer: true },
    );
  return (
    <div
      class={props.when ? `${rootClass} sui-height-reveal--open` : rootClass}
      ref={box}
      // Solid sets `inert` as the DOM PROPERTY, so `false` genuinely un-inerts.
      inert={!props.when}
      aria-hidden={attrValue(props.when ? undefined : "true")}
    >
      <div class="sui-height-reveal__inner">
        <div
          class="sui-height-reveal__content"
          ref={content}
          style={held() === null ? undefined : { height: `${held()}px`, flex: "none" }}
        >
          <Show when={keepMounted || mounted()}>{props.children}</Show>
        </div>
      </div>
    </div>
  );
  };
}

/** The base: children unmount when the close ends. */
export const HeightReveal: Component<HeightRevealDataProps> = createHeightReveal();

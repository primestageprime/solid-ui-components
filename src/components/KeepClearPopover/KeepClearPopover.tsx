// ============================================
// KeepClearPopover — Atomic (Depth 1)
// Tags: shows:tooltip, does:hover, data:scalar, role:overlay
// Owns KeepClearPopover.css; no component imports.
//
// A HOVER CARD THAT NEVER COVERS WHAT IT EXPLAINS. A chart gives it the boxes
// to keep clear (marks, lines, labels). It measures itself and takes the
// nearest spot beside the anchor that covers none of them; with none inside
// the chart, just above or just below it (`./placement`). `ChartTooltip` and
// `ScrubChartTooltip` place themselves by width alone and cover the marks.
//
// It is fixed to the screen, so a scroll calls `onClose`. It takes no pointer.
// ============================================
import { trackedEffect, attrValue, mergeProps } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { type KeepClearRect, type Placed, placePopover } from "./placement";
import "./KeepClearPopover.css";

export interface KeepClearPopoverProps {
  /** The chart's box: the anchor and `keepClear` are in its own pixels. */
  readonly host: HTMLElement | undefined;
  /** What the card is about: its centre x in the host, and the pointer's y on screen. */
  readonly anchor: { readonly x: number; readonly clientY: number };
  /** What the card must not cover. */
  readonly keepClear: readonly KeepClearRect[];
  /** The page scrolled: the card would be left behind. */
  readonly onClose: () => void;
  readonly children: JSX.Element;
}

export const KeepClearPopover: Component<KeepClearPopoverProps> = (props) => {
  let card: HTMLDivElement | undefined;
  /** Where it stands on screen, or null while it is being measured (hidden). */
  const [spot, setSpot] = createSignal<Placed | null>(null);
  trackedEffect(() => {
    const { anchor, host, keepClear } = props;
    if (host === undefined || card === undefined) return;
    const box = host.getBoundingClientRect();
    const placed = placePopover(
      {
        bx: anchor.x,
        py: anchor.clientY - box.top,
        tw: card.offsetWidth,
        th: card.offsetHeight,
        bw: box.width,
        bh: box.height,
        top: 4 - box.top,
        bottom: window.innerHeight - 4 - box.top,
      },
      keepClear,
    );
    setSpot(
      placed === null
        ? null
        : { ...placed, x: box.left + placed.x, y: box.top + placed.y },
    );
  });
  const at = (): JSX.CSSProperties => ({
    left: `${spot()?.x ?? 0}px`,
    top: `${spot()?.y ?? 0}px`,
  });
  const onScroll = (): void => props.onClose();
  window.addEventListener("scroll", onScroll, { passive: true, capture: true });
  onCleanup(() =>
    window.removeEventListener("scroll", onScroll, { capture: true }),
  );
  return (
    <div
      ref={card}
      role="tooltip"
      class="sui-keep-clear-popover"
      data-placed={attrValue(spot() === null ? undefined : "")}
      data-outside={attrValue(spot()?.outside ? "" : undefined)}
      style={at()}
    >
      {props.children}
    </div>
  );
};

/** Props that are visual/static overrides: none, the card has one look. */
export type KeepClearPopoverOverrides = Record<never, never>;

export type KeepClearPopoverDataProps = KeepClearPopoverProps;

export function createKeepClearPopover(
  defaults: KeepClearPopoverOverrides,
): Component<KeepClearPopoverDataProps> {
  return (props) => <KeepClearPopover {...mergeProps(defaults, props)} />;
}

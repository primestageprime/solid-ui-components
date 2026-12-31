// ============================================
// PayRow/about — Composite (Depth 2)
// More about one figure of a row, for a reader who rests the pointer on it. It
// opens from the figure and not from the row: the row holds two figures and a
// slider, and a card over the slider would be in the way of a drag.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { SpanTooltip } from "../Tooltip";

/** What a figure says of itself. Absent, or with nothing to say, nothing opens. */
export type About = () => JSX.Element;

/** A pointer that only crosses a figure opens nothing. */
export const ABOUT_DELAY = 400;

export const WithAbout: Component<{ readonly about: About | undefined; readonly children: JSX.Element }> = (p) => (
  <Show when={p.about} fallback={p.children}>
    {(about) => (
      <SpanTooltip content={() => about()()} openDelay={ABOUT_DELAY}>
        {p.children}
      </SpanTooltip>
    )}
  </Show>
);

// ============================================
// WhenFilled: the one rule for a tooltip with nothing to say. Private to SUI.
// Renders no element, owns no CSS.
// ============================================
import { type Accessor, Show, children } from "solid-js";
import type { JSX } from "@solidjs/web";
import { some } from "../fn";

/** A value, or an accessor of one. An absent value (`undefined`, `null`, `false`, `""`) is "nothing to say". */
export type MaybeContent = JSX.Element | Accessor<JSX.Element>;

const isFilled = (part: unknown): boolean =>
  typeof part === "string"
    ? part.trim() !== ""
    : part !== null && part !== undefined && typeof part !== "boolean";

export interface WhenFilledProps {
  readonly content: MaybeContent;
  /** Draws the frame around the content. Never called while there is none. */
  readonly children: (content: Accessor<JSX.Element>) => JSX.Element;
}

/**
 * Draws `children` only while `content` holds something.
 *
 * Mount it INSIDE Kobalte's `Portal`: that body runs only while the tooltip is
 * open, so closed tooltips never build their content. `children()` unwraps
 * accessors, fragments and `<Show>`, and builds the content once.
 */
export const WhenFilled = (props: WhenFilledProps): JSX.Element => {
  const resolved = children(() => props.content as JSX.Element);
  return (
    <Show when={some(isFilled)(resolved.toArray())}>
      {props.children(resolved)}
    </Show>
  );
};

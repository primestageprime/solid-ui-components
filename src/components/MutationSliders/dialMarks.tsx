// ============================================
// The change marks of a dial column (the payroll change marks, owner
// 2026-12-03). Composite (Depth 2), private to MutationDial; lowercase so it
// is not a component entry. Split out of dial.tsx to keep it under 500 lines.
//
// Every mark says what changed AT the change date in view. This file draws the
// badges; the frames are CSS on the pieces that own them (Surface.css for the
// card border and the strip frame, ThemedNumberInput.css and Text.css for the
// head-count frame), keyed on the data attributes dial.tsx sets.
// ============================================
import type { Component } from "solid-js";
import { Show } from "solid-js";
import {
  ChangeTabText,
  HeadsGainTabText,
  HeadsLossTabText,
} from "../Text";
import { Tooltip } from "../Tooltip";
import type { DialMark } from "./dialProps";

/** The minus sign, not a hyphen. */
const MINUS = "−";

/** "+" or "−" for a change of one, "+3" or "−3" for more. */
export const headsMarkText = (delta: number): string => {
  const sign = delta > 0 ? "+" : MINUS;
  const size = Math.abs(delta);
  return size > 1 ? `${sign}${size}` : sign;
};

/** The "+" on the card's top border, for an entity new at the change date. */
export const FreshTab: Component<{ mark: DialMark | undefined }> = (props) => (
  <Show when={props.mark?.fresh}>
    {(fresh) => (
      <Tooltip content={fresh().tip} triggerAs={ChangeTabText}>
        +
      </Tooltip>
    )}
  </Show>
);

/** The head-count badge: top-left for an increase, bottom-left for a decrease. */
export const HeadsTab: Component<{ mark: DialMark | undefined }> = (props) => (
  <Show when={props.mark?.heads?.delta ? props.mark.heads : undefined}>
    {(heads) => (
      <Tooltip
        content={heads().tip}
        triggerAs={heads().delta > 0 ? HeadsGainTabText : HeadsLossTabText}
      >
        {headsMarkText(heads().delta)}
      </Tooltip>
    )}
  </Show>
);

/** The column's `data-change-mark`: where its "new" or "reshaped" mark draws.
 *  A reshaped card draws the same card border as a new one. */
export const changeMarkOf = (mark: DialMark | undefined): string | undefined =>
  mark?.fresh?.frame ?? (mark?.reshaped === undefined ? undefined : "card");

/** The column's `aria-description` for a reshaped card (it has no badge to hover). */
export const reshapedTipOf = (mark: DialMark | undefined): string | undefined =>
  mark?.fresh === undefined ? mark?.reshaped?.tip : undefined;

/** The count box's `data-heads-change`, set while the count changed. */
export const headsChangeOf = (mark: DialMark | undefined): "" | undefined =>
  mark?.heads !== undefined && mark.heads.delta !== 0 ? "" : undefined;

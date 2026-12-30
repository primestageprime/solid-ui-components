// ============================================
// DatedChoiceCardsParts — Atomic (Depth 1)
// Tags: shows:icon, shows:status, does:view, data:enum, role:inline
// Owns DatedChoiceCardsParts.css.
//
// The room for a choice's effect, and the mark in front of a choice: a circle when it excludes another choice, a
// square when it stands on its own. Both have the look of a checkbox's box
// (internal/style/checkBox.css). A Checkbox itself has an input, and a line here is
// a button already. Private to DatedChoiceCards, so the
// package does not export it.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { ChoiceMarkShape } from "./rules";
import type { ChoiceEffect } from "./types";
import "../../internal/style/checkBox.css";
import "./DatedChoiceCardsParts.css";

/** The button of the line says whether it is in, so the mark is only drawn. */
export const ChoiceMark: Component<{
  shape: ChoiceMarkShape;
  filled: boolean;
}> = (props) => (
  <span class="sui-choice-mark-slot" aria-hidden="true">
    <span
      class={[`sui-choice-mark sui-choice-mark--${props.shape}`, { "sui-choice-mark--filled": props.filled }]}
    />
  </span>
);

const WAITING = "Working out…";

/** A figure is as wide as the words that stood in for it, or wider, so the line
 *  breaks at the same place when the figure arrives. */
export const EffectRoom: Component<{ effect: ChoiceEffect }> = (props) => (
  <span class="sui-choice-effect" data-waiting={attrValue(WAITING)}>
    {props.effect.kind === "known" ? props.effect.text : WAITING}
  </span>
);

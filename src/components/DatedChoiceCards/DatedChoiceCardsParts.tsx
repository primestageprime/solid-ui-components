// ============================================
// DatedChoiceCardsParts — Atomic (Depth 1)
// Tags: shows:icon, shows:status, does:view, data:enum, role:inline
// Owns DatedChoiceCardsParts.css.
//
// The mark in front of a choice: a circle when it excludes another choice, a
// square when it stands on its own. SUI's Checkbox draws its box only with a real
// input, and a line here is a button already. Private to DatedChoiceCards, so the
// package does not export it.
// ============================================
import type { Component } from "solid-js";
import type { ChoiceMarkShape } from "./rules";
import "./DatedChoiceCardsParts.css";

/** The button of the line says whether it is in, so the mark is only drawn. */
export const ChoiceMark: Component<{
  shape: ChoiceMarkShape;
  filled: boolean;
}> = (props) => (
  <span class="sui-choice-mark-slot" aria-hidden="true">
    <span
      class={`sui-choice-mark sui-choice-mark--${props.shape}`}
      classList={{ "sui-choice-mark--filled": props.filled }}
    />
  </span>
);

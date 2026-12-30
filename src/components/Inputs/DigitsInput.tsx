// ============================================
// DigitsInput — Atomic (Depth 1)
// Tags: shows:field, shows:number, does:type, does:edit, data:scalar, role:control
// Composes ThemedInput; owns no CSS.
//
// A whole figure that may be ABSENT. It is a text field on purpose: a number
// field answers `undefined` on its own when its figure goes from none to a
// number, so "the person emptied it" cannot be told from an echo. This field
// answers only on the browser's `change`, so an empty text means the person
// emptied it. It takes digits only. After each answer the field shows `text`
// again, so an answer the page refuses goes back to the figure that holds.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { Box } from "../Layout/Box";
import { keepKeys, refuseOtherText } from "../ThemedNumberInput/typingRules";
import { ThemedInput } from "./ThemedInput";

export interface DigitsInputProps {
  readonly label: string;
  /** The figure as the field shows it; empty for none. */
  readonly text: string;
  /** What the person typed, when they leave the field or press Enter. */
  readonly onText: (text: string) => void;
}

const refuseText = refuseOtherText(() => "whole");

const wire = (input: HTMLInputElement): void => {
  input.addEventListener("beforeinput", refuseText);
  input.addEventListener("keydown", keepKeys, true);
};

export const DigitsInput: Component<DigitsInputProps> = (props) => (
  <Box>
    <ThemedInput
      ref={ownedRef(wire)}
      label={props.label}
      inputmode="numeric"
      value={props.text}
      onChange={(event) => {
        const field = event.currentTarget;
        props.onText(field.value);
        field.value = props.text;
      }}
    />
  </Box>
);

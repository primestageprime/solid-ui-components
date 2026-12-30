// ============================================
// ThemedNumberInput Curried Variants — Depth 1 (zero CSS)
// Tags: shows:field, shows:number, does:type, does:edit, data:scalar, role:control
// Composes ThemedNumberInput; owns no CSS.
//
// SmallThemedNumberInput bakes `size: "sm"`, so a call site never passes the
// size (CONSUMER_AGENT_GUIDE §1). Approved by the owner 2026-12-09.
//
// Three variants bake what the field takes, for a figure whose kind is known:
//   WholeNumberInput        a count, a number of days or hours: digits only
//   SignedWholeNumberInput  a count that can fall: digits and a minus
//   DecimalNumberInput      a figure with a fraction, never below zero
// None sets a `min`: kobalte clamps a figure to its minimum as it mounts, and
// answers with the clamped figure.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import {
  ThemedNumberInput,
  type ThemedNumberInputProps,
} from "./ThemedNumberInput";

/** Props of the variants that bake what the field takes. */
export type TypedNumberInputProps = Omit<ThemedNumberInputProps, "takes">;

const curryTakes =
  (takes: ThemedNumberInputProps["takes"]): Component<TypedNumberInputProps> =>
  (props): JSX.Element =>
    ThemedNumberInput(mergeProps(props, { takes }));

/** A whole number that is never below zero: digits only. */
export const WholeNumberInput = curryTakes("whole");
/** A whole number that can be below zero. */
export const SignedWholeNumberInput = curryTakes("signedWhole");
/** A number with a fraction, never below zero. */
export const DecimalNumberInput = curryTakes("decimal");

/** Props of `SmallThemedNumberInput`: every ThemedNumberInput prop but `size`. */
export type SmallThemedNumberInputProps = Omit<ThemedNumberInputProps, "size">;

/** The toolbar-size number field: 29px tall, level with `SmallButton` and
 *  `CompactDropdown` in a dense row. */
export const SmallThemedNumberInput: Component<SmallThemedNumberInputProps> = (
  props,
) => <ThemedNumberInput {...mergeProps({ size: "sm" as const }, props)} />;

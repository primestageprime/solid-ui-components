// ============================================
// The line inputs — curried ThemedInput variants (Depth 1).
// Tags: shows:field, shows:text, does:type, data:text, role:control
//
// `ThemedInput` stops at 80 characters. These fill their line, so a button
// after one stands next to it. The rules live in ThemedInputs.css.
//
//   LineInput      the field of a TypeToConfirm
//   CodeLineInput  monospace, for an exact string: the field of a CopyField
//
// They are parts of those two components, so `Inputs` does not export them.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import { ThemedInput, type ThemedInputProps } from "./ThemedInput";

type LineInputProps = Omit<ThemedInputProps, "class" | "style" | "label">;

const curry =
  (look: string): Component<LineInputProps> =>
  (props): JSX.Element =>
    ThemedInput(mergeProps(props, { class: look }));

export const LineInput = curry("themed-input--line");
export const CodeLineInput = curry("themed-input--line themed-input--code");

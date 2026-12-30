// ============================================
// The dial-name inputs — curried NameInput variants (Depth 1, zero CSS).
// Tags: shows:field, shows:text, does:type, does:edit, data:text, role:control
//
// An in-place rename over a dial's name (MutationDial `nameEditor`, Peter
// 2026-12-02): the field sits where the name is, at the name's size, and
// takes focus with its text selected. What Enter, Escape and blur do is the
// consumer's business.
//
//   DialNameInput        13px, weight 600: a role's name
//   StrongDialNameInput  13px, weight 700: a group's name
//
// Lowercase filename ON PURPOSE: curried variants, not a component entry.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import { NameInput, type NameInputProps } from "./NameInput";

/** The props a dial-name input takes: everything but the look. */
export type DialNameInputProps = Omit<NameInputProps, "look" | "autoSelect">;

const curry =
  (look: "dial-name" | "dial-name-strong"): Component<DialNameInputProps> =>
  (props): JSX.Element =>
    NameInput(mergeProps({ look, autoSelect: true }, props));

/** A role's name, renamed in place: 16px tall, 13px, weight 600. */
export const DialNameInput = curry("dial-name");

/** A group's name, renamed in place: the same at weight 700. */
export const StrongDialNameInput = curry("dial-name-strong");

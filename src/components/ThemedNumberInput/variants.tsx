// ============================================
// ThemedNumberInput Curried Variants — Depth 1 (zero CSS)
// Tags: shows:field, shows:number, does:type, does:edit, data:scalar, role:control
// Composes ThemedNumberInput; owns no CSS.
//
// SmallThemedNumberInput bakes `size: "sm"`, so a call site never passes the
// size (CONSUMER_AGENT_GUIDE §1). Approved by the owner 2026-12-09.
// ============================================
import { type Component, mergeProps } from "solid-js";
import {
  ThemedNumberInput,
  type ThemedNumberInputProps,
} from "./ThemedNumberInput";

/** Props of `SmallThemedNumberInput`: every ThemedNumberInput prop but `size`. */
export type SmallThemedNumberInputProps = Omit<ThemedNumberInputProps, "size">;

/** The toolbar-size number field: 29px tall, level with `SmallButton` and
 *  `CompactDropdown` in a dense row. */
export const SmallThemedNumberInput: Component<SmallThemedNumberInputProps> = (
  props,
) => <ThemedNumberInput {...mergeProps({ size: "sm" as const }, props)} />;

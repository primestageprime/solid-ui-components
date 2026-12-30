// ============================================
// CaptionedField — Composite (Depth 2)
// Tags: shows:field, shows:text, does:edit, data:scalar, role:row
// Composes Layout, Surface and Text. Zero CSS.
//
// One field of a form: its caption, the control, and under it a hint and what
// is wrong. The control is any SUI input. `FieldFlow` sets fields side by side
// and wraps them. `FieldBlock` holds a field and the fields that depend on it.
//
// An input that shows its own error (ThemedNumberInput) gets it there, and
// `error` stays empty here. In a form that is one column of fields, use
// FormField.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { TightStack, createRow } from "../Layout";
import { createSurface } from "../Surface";
import { DangerSublabel, TextSublabel } from "../Text";

/** Fields side by side, 20px apart, each as wide as its control. */
export const FieldFlow = createRow({
  align: "start",
  wrap: true,
  style: { gap: "20px" },
});

/** A field and the fields that depend on it, as one block. */
export const FieldBlock = createSurface({
  padding: "sm",
  radius: "sm",
  bg: "var(--sui-bg-inset, rgba(255, 255, 255, 0.04))",
  borderColor: "transparent",
});

export interface CaptionedFieldProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "style"> {
  caption: string;
  /** What the choice means, under the control. */
  hint?: string;
  /** What is wrong with the value. A screen reader says it when it appears. */
  error?: string;
  children: JSX.Element;
}

export const CaptionedField: Component<CaptionedFieldProps> = (props) => {
  const [local, others] = splitProps(props, [
    "caption",
    "hint",
    "error",
    "children",
  ]);
  return (
    <TightStack {...others}>
      <TextSublabel>{local.caption}</TextSublabel>
      {local.children}
      <Show when={local.hint}>
        <TextSublabel>{local.hint}</TextSublabel>
      </Show>
      <Show when={local.error}>
        <DangerSublabel role="alert">{local.error}</DangerSublabel>
      </Show>
    </TightStack>
  );
};

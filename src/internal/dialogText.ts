// The words of a form in a dialog, at the size a person reads beside a field.
// (Not exported from the package.)
import type { Component } from "solid-js";
import { type TextDataProps, createText } from "../components/Text";

/** What a field asks: regular weight, in the quiet colour, as `ThemedInput` draws its own label. */
export const FieldLabelText: Component<TextDataProps & { for?: string }> = createText({
  variant: "body",
  as: "label",
});

/** What is wrong, at the size of a hint. */
export const DangerUnits = createText({
  variant: "units",
  color: "var(--sui-danger)",
  as: "span",
});

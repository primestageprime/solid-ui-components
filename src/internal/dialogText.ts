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

/** The same, under a field that has no hint to give up. It is as tall as the
 *  line above the buttons and that line's wider gap (`FormDialog`), which goes
 *  while this one shows, so the dialog keeps its height. */
export const FaultLine: Component<TextDataProps> = createText({
  variant: "units",
  color: "var(--sui-danger)",
  as: "span",
  style: { "min-height": "calc(1.25rem + 8px)" },
});

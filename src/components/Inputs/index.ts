// noAutofill — the attributes every text-like input carries by default, and
// the `autofill` opt-in for a field that holds the user's own details.
export {
  NO_AUTOFILL_ATTRS,
  NO_AUTOFILL_TEXT_ATTRS,
  noAutofillAttrs,
  noAutofillTextAttrs,
  wantsAutofill,
} from "./noAutofill";
export type {
  AutofillChoice,
  AutofillProps,
  AutofillTextChoice,
  NoAutofillAttrs,
  NoAutofillTextAttrs,
} from "./noAutofill";
export { ThemedInput } from "./ThemedInput";
export type { ThemedInputProps } from "./ThemedInput";
export { DigitsInput } from "./DigitsInput";
export type { DigitsInputProps } from "./DigitsInput";
export { NameInput } from "./NameInput";
export type { NameInputProps } from "./NameInput";
// The in-place rename over a dial's name (MutationDial `nameEditor`).
export { DialNameInput, StrongDialNameInput } from "./nameInputs";
export type { DialNameInputProps } from "./nameInputs";
export { ThemedTextarea } from "./ThemedTextarea";
export type { ThemedTextareaProps } from "./ThemedTextarea";
// FillTextArea — the fill-the-parent sibling of ThemedTextarea; data-only, re-exported as-is.
export { FillTextArea } from "./FillTextArea";
export type { FillTextAreaProps } from "./FillTextArea";

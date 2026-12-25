// ============================================
// What a number field takes from the keyboard, a paste and the wheel.
//
// Kobalte's NumberField has four behaviours no form field of ours wants:
//   1. Its parser reads `e` as an exponent, so a typed or pasted letter is
//      accepted and the value empties or jumps on blur. `refuseOtherText`
//      drops an edit whose text is outside the field's characters.
//   2. Its spin button reads End as "set the maximum" and Home as "set the
//      minimum". Here both keys only move the caret, with or without bounds.
//   3. It commits typed text on the native `change`, which fires after
//      keydown, so an Enter-to-save handler reads the old value. `keepKeys`
//      fires `change` first.
//   4. It changes the value on a wheel tick while the field has focus. The
//      field passes `changeOnWheel={false}`, and the page scrolls.
// ============================================

/** What a field takes. `any` is every text without a letter. */
export type NumberText = "any" | "whole" | "signedWhole" | "decimal" | "amount";

const NUMBER_TEXT: Readonly<Record<NumberText, RegExp>> = {
  any: /^[^\p{L}]*$/u,
  whole: /^[0-9,\s]*$/,
  signedWhole: /^[0-9,\s\u2212-]*$/,
  decimal: /^[0-9.,\s]*$/,
  amount: /^[0-9.,$\s]*$/,
};

/** The text an edit inserts: `data`, or the plain text a paste or a drop
 *  carries in `dataTransfer`. Null for a deletion, which is always allowed. */
const insertedText = (event: InputEvent): string | null =>
  event.data ?? event.dataTransfer?.getData("text/plain") ?? null;

/** Drops an edit that inserts text the field does not take. */
export const refuseOtherText =
  (takes: () => NumberText) =>
  (event: InputEvent): void => {
    const text = insertedText(event);
    if (text !== null && !NUMBER_TEXT[takes()].test(text))
      event.preventDefault();
  };

/** Home and End stay with the browser; Enter commits the typed text first. */
export const keepKeys = (event: KeyboardEvent): void => {
  if (event.key === "Home" || event.key === "End") event.stopPropagation();
  else if (event.key === "Enter")
    event.currentTarget?.dispatchEvent(new Event("change", { bubbles: true }));
};

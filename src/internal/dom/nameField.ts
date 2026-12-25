// nameField — names the one field inside a labelled row, from the row's own
// label and hint.
//
// A row takes ANY control as children, and each control names itself in its own
// way (`aria-label`, `aria-labelledby`, a native `<label>`). The row can't pass
// a prop into a child it does not know, and a caller who threads an id by hand
// forgets one. So the row reads the drawn field and writes the attributes.
//
// It never takes a name away: a field that already has one keeps it, and the
// row then names itself as a group instead.
import { filter, find, some } from "../../fn";

/** Everything a person fills in or picks from. A plain button is not a field:
 *  its own words name it. */
const FIELD = [
  "input:not([type=hidden])",
  "select",
  "textarea",
  "[role=combobox]",
  "[role=radiogroup]",
  "[role=slider]",
  "[role=switch]",
  "button[aria-haspopup=listbox]",
].join(",");

const hasText = (text: string | null | undefined): boolean =>
  (text ?? "").trim() !== "";

/** The fields that a person can reach in `slot`, in order. */
export const fieldsIn = (slot: Element): readonly HTMLElement[] =>
  filter(
    (el: HTMLElement) => el.closest("[aria-hidden=true]") === null,
    [...slot.querySelectorAll<HTMLElement>(FIELD)],
  );

/** Whether the field has a name that this row did not give it. */
const isNamed = (field: Element, labelId: string): boolean => {
  if (hasText(field.getAttribute("aria-label"))) return true;
  const by = field.getAttribute("aria-labelledby");
  if (by !== null) return !by.split(" ").includes(labelId);
  const labels = (field as HTMLInputElement).labels;
  return some(
    (label: HTMLLabelElement) =>
      label.id !== labelId && hasText(label.textContent),
    [...(labels ?? [])],
  );
};

/** `ids` without `id`. */
const withoutId = (ids: string | null, id: string): readonly string[] =>
  filter(
    (other: string) => other !== "" && other !== id,
    (ids ?? "").split(" "),
  );

/** Add or remove `id` in the field's description, and keep the field's own. */
export const describeField = (
  field: Element,
  id: string,
  on: boolean,
): void => {
  const others = withoutId(field.getAttribute("aria-describedby"), id);
  const ids = on ? [...others, id] : others;
  if (ids.length === 0) field.removeAttribute("aria-describedby");
  else field.setAttribute("aria-describedby", ids.join(" "));
};

export interface FieldNames {
  /** The row's label, as text. */
  readonly label: string;
  readonly labelId: string;
  readonly hintId: string;
  /** Whether the row draws its hint now. */
  readonly hasHint: boolean;
}

/** The field that a row named. */
export interface NamedField {
  /** The id for the label's `for`. Absent for a pop-up trigger: a native label
   *  replaces a button's own words, and those are the value. */
  readonly labelFor?: string;
}

/** Name the first unnamed field in `slot`, or answer undefined when it has none. */
export const nameField = (
  slot: Element,
  { label, labelId, hintId, hasHint }: FieldNames,
): NamedField | undefined => {
  const fields = fieldsIn(slot);
  const field = find((el: Element) => !isNamed(el, labelId), fields);
  if (field === undefined) {
    // A `Picker` takes the same words as its own `label`. It needs no name from
    // the row, only the hint, and a group around it would say the words twice.
    const same = find(
      (el: Element) => el.getAttribute("aria-label")?.trim() === label.trim(),
      fields,
    );
    if (same === undefined) return undefined;
    describeField(same, hintId, hasHint);
    return {};
  }
  if (field.id === "") field.id = `${labelId}-field`;
  // A pop-up trigger's words are its VALUE, so its name is the label and then
  // itself: "Date format, 2027-01-31".
  const isTrigger = field.matches("button, [role=combobox]:not(input)");
  field.setAttribute(
    "aria-labelledby",
    isTrigger ? `${labelId} ${field.id}` : labelId,
  );
  describeField(field, hintId, hasHint);
  return isTrigger ? {} : { labelFor: field.id };
};

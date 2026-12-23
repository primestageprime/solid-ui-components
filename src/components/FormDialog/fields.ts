// The fields a `FormDialog` can ask for, the value each one gives, and why a
// value cannot be sent. Pure: no component, no signal.
//
// `raw` is what a field holds while a person types: text for words, a day and a
// choice; a number, or nothing, for a figure. Money is integer cents throughout.
import { some } from "../../fn";
import { formatCents } from "../../internal/format/cents";

interface FieldWords {
  /** What it asks. It names the field. */
  readonly label: string;
  /** One line under the field. */
  readonly hint?: string;
}

/** Words, trimmed. They cannot be blank. */
export interface TextFormField extends FieldWords {
  readonly kind: "text";
  readonly start?: string;
  readonly placeholder?: string;
}

/** A figure. `whole` has no fraction, `money` is integer cents, and in `percent`
 *  20 means 20%. */
export interface FigureFormField extends FieldWords {
  readonly kind: "whole" | "money" | "percent";
  readonly start?: number;
  /** The least and the most, in the field's own unit (cents for money). */
  readonly min?: number;
  readonly max?: number;
}

/** A day, as ISO `YYYY-MM-DD`. */
export interface DateFormField extends FieldWords {
  readonly kind: "date";
  readonly start?: string;
}

export interface FormOption<Id extends string = string> {
  /** Never empty: a menu reads an empty id as "nothing picked". So an answer
   *  such as "No type" has an id of its own, e.g. "none". */
  readonly id: Id;
  readonly label: string;
}

/** Two to four short answers, all in view. */
export interface ChoiceFormField<Id extends string = string> extends FieldWords {
  readonly kind: "choice";
  readonly options: readonly FormOption<Id>[];
  readonly start: Id;
}

/** One item of a list that comes from data. It opens as a menu. */
export interface PickFormField<Id extends string = string> extends FieldWords {
  readonly kind: "pick";
  readonly options: readonly FormOption<Id>[];
  readonly start?: Id;
}

export type FormField =
  | TextFormField
  | FigureFormField
  | DateFormField
  | ChoiceFormField
  | PickFormField;

/** The questions, in order. The key names the value in the answer. */
export type FormFields = Readonly<Record<string, FormField>>;

/** `R` again, and each `start` of a choice must be one of its own ids. */
export type StartsOnOwnOption<R extends FormFields> = {
  readonly [K in keyof R]: R[K] extends { readonly options: readonly FormOption<infer Id>[] }
    ? { readonly start?: Id }
    : unknown;
};

/** What one field gives: its option's id, text, or a number. */
export type FormFieldValue<F extends FormField> = F extends {
  readonly options: readonly FormOption<infer Id>[];
}
  ? Id
  : F extends FigureFormField
    ? number
    : string;

/** The answer: every field has a value that can be used. */
export type FormValues<R extends FormFields> = {
  readonly [K in keyof R]: FormFieldValue<R[K]>;
};

/** The answer so far: a field that cannot be used yet is undefined. */
export type FormDraft<R extends FormFields> = {
  readonly [K in keyof R]: FormFieldValue<R[K]> | undefined;
};

export type RawValue = string | number | undefined;

const isFigure = (field: FormField): field is FigureFormField =>
  field.kind === "whole" || field.kind === "money" || field.kind === "percent";

/** What the field holds when the dialog opens. */
export const startOf = (field: FormField): RawValue =>
  field.start ?? (isFigure(field) || field.kind === "pick" ? undefined : "");

const figureWords = (field: FigureFormField, value: number): string => {
  if (field.kind === "money") return formatCents(value);
  const digits = value.toLocaleString("en-US");
  return field.kind === "percent" ? `${digits}%` : digits;
};

const figureProblem = (field: FigureFormField, raw: RawValue): string | undefined => {
  if (typeof raw !== "number" || !Number.isFinite(raw))
    return field.kind === "money" ? "Type an amount." : "Type a number.";
  if (field.kind === "whole" && !Number.isInteger(raw)) return "Type a whole number.";
  if (field.min !== undefined && raw < field.min)
    return field.kind === "money" && field.min === 1
      ? "Type an amount above $0.00."
      : `Type ${figureWords(field, field.min)} or more.`;
  if (field.max !== undefined && raw > field.max)
    return `Type ${figureWords(field, field.max)} or less.`;
  return undefined;
};

/** Why the value cannot be sent, or undefined when it can. */
export const problemOf = (field: FormField, raw: RawValue): string | undefined => {
  switch (field.kind) {
    case "text":
      return String(raw ?? "").trim() === "" ? "Fill this in." : undefined;
    case "date":
      return raw === "" || raw === undefined ? "Pick a day." : undefined;
    case "choice":
    case "pick":
      return some((option: FormOption) => option.id === raw, [...field.options])
        ? undefined
        : "Pick one.";
    default:
      return figureProblem(field, raw);
  }
};

/** The same, for a line that is not at the field: "Price: type an amount." */
export const problemWithLabel = (field: FormField, raw: RawValue): string | undefined => {
  const words = problemOf(field, raw);
  return words && `${field.label}: ${words.charAt(0).toLowerCase()}${words.slice(1)}`;
};

/** The value to send, or undefined when it cannot be used. */
export const usableOf = (field: FormField, raw: RawValue): RawValue =>
  problemOf(field, raw) !== undefined ? undefined : field.kind === "text" ? String(raw).trim() : raw;

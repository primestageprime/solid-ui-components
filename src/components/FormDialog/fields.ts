// The fields a `FormDialog` can ask for, the value each one gives, and why a
// value cannot be sent. Pure: no component, no signal.
//
// `raw` is what a field holds while a person types: text for words, a day and a
// choice; a number, or nothing, for a figure. Money is integer cents throughout.
import { filter, map, some } from "../../fn";
import { formatCents } from "../../internal/format/cents";
import type { Phrase } from "../PhraseText";

/** The answers so far, as a rule of one field reads them. */
export type FormAnswers = Readonly<Record<string, unknown>>;

interface FieldWords {
  /** What it asks. It names the field. */
  readonly label: string;
  /** One line under the field. */
  readonly hint?: string;
  /** The field is asked only while this is true. Hidden, it holds what was
   *  typed, and its answer is undefined. Pure. */
  readonly when?: (answers: FormAnswers) => boolean;
  /** The words for an empty field, e.g. "Enter a pay". They stand alone, so they
   *  name the field. */
  readonly blank?: string;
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
  /** An empty field is an answer: null. */
  readonly optional?: true;
}

/** A least and a most amount of money, side by side. Each is integer cents, and
 *  the most is above the least. */
export interface MoneyRangeFormField extends FieldWords {
  readonly kind: "moneyRange";
  readonly start: MoneyRange;
  /** The range that the other answers propose. The field follows it until the
   *  person types either end. Undefined leaves the range as it is. Pure. */
  readonly follows?: (answers: FormAnswers) => MoneyRange | undefined;
}

export type MoneyRange = readonly [min: number, max: number];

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

/** One of a few answers, all in view: in a row, or stacked when the row does not
 *  fit. With no `start` nothing is picked, and the form waits for a pick. */
export interface ChoiceFormField<Id extends string = string> extends FieldWords {
  readonly kind: "choice";
  readonly options: readonly FormOption<Id>[];
  readonly start?: Id;
}

/** One item of a list that comes from data. It opens as a menu. */
export interface PickFormField<Id extends string = string> extends FieldWords {
  readonly kind: "pick";
  readonly options: readonly FormOption<Id>[];
  readonly start?: Id;
}

export interface TickOption<Id extends string = string> extends FormOption<Id> {
  /** One line under the option. */
  readonly hint?: Phrase;
}

/** Any number of a few answers, each with its own tick. */
export interface SeveralFormField<Id extends string = string> extends FieldWords {
  readonly kind: "several";
  readonly options: readonly TickOption<Id>[];
  readonly start?: readonly Id[];
  /** How many must be ticked. 1 when absent; 0 lets the person tick none. */
  readonly atLeast?: number;
}

export type FormField =
  | TextFormField
  | FigureFormField
  | MoneyRangeFormField
  | DateFormField
  | ChoiceFormField
  | SeveralFormField
  | PickFormField;

/** The questions, in order. The key names the value in the answer. */
export type FormFields = Readonly<Record<string, FormField>>;

/** `R` again, and each `start` of a choice must be one of its own ids. */
export type StartsOnOwnOption<R extends FormFields> = {
  readonly [K in keyof R]: R[K] extends { readonly options: readonly FormOption<infer Id>[] }
    ? { readonly start?: R[K] extends { readonly kind: "several" } ? readonly Id[] : Id }
    : unknown;
};

/** What one field gives: its option's id, the ticked ids, text, or a number. */
export type FormFieldValue<F extends FormField> = F extends {
  readonly options: readonly FormOption<infer Id>[];
}
  ? F extends { readonly kind: "several" }
    ? readonly Id[]
    : Id
  : F extends MoneyRangeFormField
    ? MoneyRange
    : F extends FigureFormField
      ? F extends { readonly optional: true }
        ? number | null
        : number
      : string;

/** What an answer holds for a field: its value, or undefined when it may be hidden. */
type FormAnswerOf<F extends FormField> = F extends { readonly when: unknown }
  ? FormFieldValue<F> | undefined
  : FormFieldValue<F>;

/** The answer: every field that is asked has a value that can be used. */
export type FormValues<R extends FormFields> = {
  readonly [K in keyof R]: FormAnswerOf<R[K]>;
};

/** The answer so far: a field that cannot be used yet is undefined. */
export type FormDraft<R extends FormFields> = {
  readonly [K in keyof R]: FormFieldValue<R[K]> | undefined;
};

/** The two ends of a range as typed. */
export type RawRange = readonly [min: number | undefined, max: number | undefined];

export type RawValue = string | number | readonly string[] | RawRange | undefined;

export const rangeEnds = (raw: RawValue): RawRange =>
  Array.isArray(raw) ? (raw as unknown as RawRange) : [undefined, undefined];

/** Is `next` what the field holds already? A number field also reports its own
 *  value when it mounts. */
export const sameRaw = (field: FormField, before: RawValue, next: RawValue): boolean => {
  if (field.kind !== "moneyRange") return before === next;
  const [was, now] = [rangeEnds(before), rangeEnds(next)];
  return was[0] === now[0] && was[1] === now[1];
};

/** What the field holds when the dialog opens. */
export const startOf = (field: FormField): RawValue =>
  field.start ?? (field.kind === "text" || field.kind === "date" ? "" : undefined);

/** The ticked ids, in the order of the options. */
export const tickedOf = (field: SeveralFormField, raw: RawValue): readonly string[] => {
  const ids = Array.isArray(raw) ? (raw as readonly string[]) : [];
  return filter(
    (id: string) => ids.includes(id),
    map((option: TickOption) => option.id, [...field.options]),
  );
};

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

const rangeProblem = (raw: RawValue): string | undefined => {
  const [min, max] = rangeEnds(raw);
  if (min === undefined || max === undefined) return "Type an amount.";
  return max > min ? undefined : "Max must be greater than min";
};

/** Nothing is typed, in one of the two ends for a range. */
const isBlank = (field: FormField, raw: RawValue): boolean =>
  field.kind === "moneyRange"
    ? some((end: number | undefined) => end === undefined, [...rangeEnds(raw)])
    : raw === undefined || (typeof raw === "string" && raw.trim() === "");

/** Why the value cannot be sent, or undefined when it can. */
export const problemOf = (field: FormField, raw: RawValue): string | undefined => {
  if (isBlank(field, raw)) {
    if ("optional" in field && field.optional) return undefined;
    if (field.blank !== undefined) return field.blank;
  }
  switch (field.kind) {
    case "moneyRange":
      return rangeProblem(raw);
    case "text":
      return String(raw ?? "").trim() === "" ? "Fill this in." : undefined;
    case "date":
      return raw === "" || raw === undefined ? "Pick a day." : undefined;
    case "choice":
    case "pick":
      return some((option: FormOption) => option.id === raw, [...field.options])
        ? undefined
        : "Pick one.";
    case "several": {
      const least = field.atLeast ?? 1;
      if (tickedOf(field, raw).length >= least) return undefined;
      return `Tick at least ${least === 1 ? "one" : least}.`;
    }
    default:
      return figureProblem(field, raw);
  }
};

/** The same, for a line that is not at the field: "Price: type an amount." The
 *  field's own words for a blank name it, and so do the words of a range. */
export const problemWithLabel = (field: FormField, raw: RawValue): string | undefined => {
  const words = problemOf(field, raw);
  if (words !== undefined && (words === field.blank || (field.kind === "moneyRange" && !isBlank(field, raw))))
    return words;
  return words && `${field.label}: ${words.charAt(0).toLowerCase()}${words.slice(1)}`;
};

/** The value to send, or undefined when it cannot be used. An empty optional
 *  figure is null. */
export const usableOf = (field: FormField, raw: RawValue): RawValue | null => {
  if (problemOf(field, raw) !== undefined) return undefined;
  if ("optional" in field && field.optional && isBlank(field, raw)) return null;
  if (field.kind === "several") return tickedOf(field, raw);
  return field.kind === "text" ? String(raw).trim() : raw;
};

// FormFieldRow — one question of a `FormDialog`: its label, its control and its
// hint. What is wrong stands right under the control, in the error colour. It
// takes the place of the hint. A field with no hint holds no empty line for it:
// the line above the buttons gives up its room then (`FormDialog`).
// (Not exported from the package.)
import { trackedEffect } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, Match, Show, Switch, createUniqueId, For } from "solid-js";
import { filter, some } from "../../fn";
import { DangerUnits, FaultLine, FieldLabelText } from "../../internal/dialogText";
import { Swap } from "../../internal/Swap";
import { fieldsIn, nameField } from "../../internal/dom/nameField";
import { centsOf } from "../../internal/format/cents";
import "../../internal/style/invalidField.css";
import "../../internal/style/settingTouch.css";
import { CheckboxField } from "../Checkbox";
import { CurrencyInputByScale } from "../CurrencyInput";
import { DatePicker } from "../DatePicker";
import { NameInput } from "../Inputs";
import { Column, NarrowStack, SettingsStack, TightStack } from "../Layout";
import { Picker } from "../Picker";
import { RangeAmountGroup } from "../RangeAmountGroup";
import { TextUnits } from "../Text";
import { ThemedNumberInput } from "../ThemedNumberInput";
import { FittingChoice } from "./fittingChoice";
import {
  type ChoiceFormField,
  type DateFormField,
  type FigureFormField,
  type FormField,
  type MoneyRangeFormField,
  type PickFormField,
  type RawValue,
  rangeEnds,
  type SeveralFormField,
  type TextFormField,
  tickedOf,
} from "./fields";

const PERCENT: Intl.NumberFormatOptions = {
  style: "unit",
  unit: "percent",
  maximumFractionDigits: 2,
};

export interface FormFieldRowProps {
  field: FormField;
  raw: RawValue;
  /** What is wrong, once it is time to say so. */
  problem?: string;
  /** The id of those words. The main button names them as its reason. */
  problemId: string;
  /** The first field takes the focus when the dialog opens. */
  first: boolean;
  readOnly: boolean;
  onEdit: (raw: RawValue) => void;
  /** The focus went to another place in the page. */
  onLeave: () => void;
  /** Gives the box of the control. */
  ref: (slot: HTMLElement) => void;
}

/** `field` as `F`, when it is one of these kinds. */
const as = <F extends FormField>(field: FormField, ...kinds: readonly F["kind"][]) =>
  some((kind: string) => kind === field.kind, [...kinds]) ? (field as F) : undefined;

export const FormFieldRow: Component<FormFieldRowProps> = (props) => {
  const labelId = `form-${createUniqueId()}`;
  const hintId = `${labelId}-hint`;
  const [slot, setSlot] = createSignal<HTMLElement>();
  const [labelFor, setLabelFor] = createSignal<string>();

  const text = () => String(props.raw ?? "");
  /** The picked option's id. A function, not a condition in the JSX: Solid makes
   *  a memo of that on each read, and a control reads it in its click handler,
   *  where nothing disposes the memo. */
  const picked = () => (props.raw === undefined ? undefined : text());
  const figure = () => (typeof props.raw === "number" ? props.raw : undefined);
  /** A field that starts at zero or above takes no minus sign. Every other limit
   *  is an error in words: a figure that changes by itself is not what was typed. */
  const floor = (field: FigureFormField) => ((field.min ?? -1) >= 0 ? 0 : undefined);

  const namesItself = () => props.field.kind === "several" || props.field.kind === "moneyRange";
  const group = () => ({
    role: "group" as const,
    "aria-labelledby": labelId,
    "aria-describedby": props.problem === undefined ? hintId : props.problemId,
  });

  trackedEffect(() => {
    const el = slot();
    if (el === undefined) return;
    const wrong = props.problem !== undefined;
    if (props.field.kind === "moneyRange")
      for (const end of fieldsIn(el)) end.setAttribute("aria-invalid", String(wrong));
    // Ticks and the ends of a range name themselves, in a group.
    if (namesItself()) return;
    const names = { label: props.field.label, labelId };
    const named = nameField(el, {
      ...names,
      hintId,
      hasHint: !wrong && Boolean(props.field.hint),
    });
    nameField(el, { ...names, hintId: props.problemId, hasHint: wrong });
    setLabelFor(named?.labelFor);
    fieldsIn(el)[0]?.setAttribute("aria-invalid", String(wrong));
  });

  return (
    <NarrowStack
      data-form-field=""
      data-touch-room=""
      onFocusOut={(e: FocusEvent & { currentTarget: HTMLElement }) => {
        // Another window took the focus: the person did not leave the field.
        if (!document.hasFocus()) return;
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        props.onLeave();
      }}
    >
      <FieldLabelText
        id={labelId}
        for={labelFor()}
        class={props.field.kind === "moneyRange" ? "sui-sr-only" : undefined}
      >
        {props.field.label}
      </FieldLabelText>
      <TightStack>
        <Column
          ref={ownedRef((el: HTMLElement) => {
            setSlot(el);
            props.ref(el);
          })}
        >
          <Switch>
            <Match when={as<TextFormField>(props.field, "text")}>
              {(field) => (
                <NameInput
                  autoSelect={props.first}
                  placeholder={field().placeholder}
                  readonly={props.readOnly}
                  value={text()}
                  onInput={(e) => props.onEdit(e.currentTarget.value)}
                />
              )}
            </Match>
            <Match when={as<FigureFormField>(props.field, "money")}>
              {(field) => (
                <CurrencyInputByScale
                  name={labelId}
                  min={floor(field())}
                  readonly={props.readOnly}
                  value={() => {
                    const cents = figure();
                    return cents === undefined ? undefined : cents / 100;
                  }}
                  onChange={(dollars) =>
                    props.onEdit(dollars === undefined ? undefined : centsOf(dollars))
                  }
                />
              )}
            </Match>
            <Match when={as<MoneyRangeFormField>(props.field, "moneyRange")}>
              {(_) => {
                const ends = () => rangeEnds(props.raw);
                const dollars = (cents: number | undefined) =>
                  cents === undefined ? undefined : cents / 100;
                const cents = (typed: number | undefined) =>
                  typed === undefined ? undefined : centsOf(typed);
                return (
                  <RangeAmountGroup {...group()}>
                    <CurrencyInputByScale
                      name={`${labelId}-min`}
                      label="Min"
                      readonly={props.readOnly}
                      value={() => dollars(ends()[0])}
                      onChange={(typed) => props.onEdit([cents(typed), ends()[1]])}
                    />
                    <CurrencyInputByScale
                      name={`${labelId}-max`}
                      label="Max"
                      readonly={props.readOnly}
                      value={() => dollars(ends()[1])}
                      onChange={(typed) => props.onEdit([ends()[0], cents(typed)])}
                    />
                  </RangeAmountGroup>
                );
              }}
            </Match>
            <Match when={as<FigureFormField>(props.field, "whole", "percent")}>
              {(field) => (
                <ThemedNumberInput
                  name={labelId}
                  min={floor(field())}
                  readonly={props.readOnly}
                  formatOptions={field().kind === "percent" ? PERCENT : undefined}
                  value={figure}
                  onChange={props.onEdit}
                />
              )}
            </Match>
            <Match when={as<DateFormField>(props.field, "date")}>
              <DatePicker readonly={props.readOnly} value={text()} onChange={props.onEdit} />
            </Match>
            <Match when={as<ChoiceFormField>(props.field, "choice")}>
              {(field) => (
                <FittingChoice
                  options={field().options}
                  picked={picked()}
                  first={props.first}
                  disabled={props.readOnly}
                  onPick={props.onEdit}
                />
              )}
            </Match>
            <Match when={as<SeveralFormField>(props.field, "several")}>
              {(field) => {
                const ticked = () => tickedOf(field(), props.raw);
                return (
                  <SettingsStack
                    {...group()}
                  >
                    <For each={field().options}>
                      {(option) => (
                        <CheckboxField
                          label={option.label}
                          hint={option.hint}
                          checked={ticked().includes(option.id)}
                          disabled={props.readOnly}
                          onCheckedChange={(on) =>
                            props.onEdit(
                              on
                                ? [...ticked(), option.id]
                                : filter((id: string) => id !== option.id, [...ticked()]),
                            )
                          }
                        />
                      )}
                    </For>
                  </SettingsStack>
                );
              }}
            </Match>
            <Match when={as<PickFormField>(props.field, "pick")}>
              {(field) => (
                <Picker
                  label={field().label}
                  options={field().options}
                  picked={picked() ?? null}
                  onPick={props.onEdit}
                />
              )}
            </Match>
          </Switch>
        </Column>
        <Show
          when={props.field.hint}
          fallback={
            <FaultLine
              class={props.problem === undefined ? "sui-sr-only" : undefined}
              id={props.problemId}
              aria-live="polite"
            >
              {props.problem}
            </FaultLine>
          }
        >
          {(hint) => (
            <Swap
              showing={props.problem === undefined ? "first" : "second"}
              first={<TextUnits id={hintId}>{hint()}</TextUnits>}
              second={
                <DangerUnits id={props.problemId} aria-live="polite">
                  {props.problem}
                </DangerUnits>
              }
            />
          )}
        </Show>
      </TightStack>
    </NarrowStack>
  );
};

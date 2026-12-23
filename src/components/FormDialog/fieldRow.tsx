// FormFieldRow — one question of a `FormDialog`: its label, its control, and one
// line for the hint or for what is wrong. Both have their room from the start,
// so an error moves nothing. (Not exported from the package.)
import {
  type Component,
  Match,
  Switch,
  createEffect,
  createSignal,
  createUniqueId,
} from "solid-js";
import { map, some } from "../../fn";
import { Swap } from "../../internal/Swap";
import { fieldsIn, nameField } from "../../internal/dom/nameField";
import { centsOf } from "../../internal/format/cents";
import "../../internal/style/invalidField.css";
import "../../internal/style/settingTouch.css";
import { CurrencyInputByScale } from "../CurrencyInput";
import { DatePicker } from "../DatePicker";
import { NameInput } from "../Inputs";
import { Column, FieldMessageBox, TightStack } from "../Layout";
import { Picker } from "../Picker";
import { SegmentedControl } from "../SegmentedControl";
import { DangerSublabel, SettingLabelText, TextSublabel } from "../Text";
import { ThemedNumberInput } from "../ThemedNumberInput";
import type {
  ChoiceFormField,
  DateFormField,
  FigureFormField,
  FormField,
  FormOption,
  PickFormField,
  RawValue,
  TextFormField,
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
  const problemId = `${labelId}-problem`;
  const [slot, setSlot] = createSignal<HTMLElement>();
  const [labelFor, setLabelFor] = createSignal<string>();

  const text = () => String(props.raw ?? "");
  const figure = () => (typeof props.raw === "number" ? props.raw : undefined);
  /** A field that starts at zero or above takes no minus sign. Every other limit
   *  is an error in words: a figure that changes by itself is not what was typed. */
  const floor = (field: FigureFormField) => ((field.min ?? -1) >= 0 ? 0 : undefined);

  createEffect(() => {
    const el = slot();
    if (el === undefined) return;
    const wrong = props.problem !== undefined;
    const names = { label: props.field.label, labelId };
    const named = nameField(el, {
      ...names,
      hintId,
      hasHint: !wrong && Boolean(props.field.hint),
    });
    nameField(el, { ...names, hintId: problemId, hasHint: wrong });
    setLabelFor(named?.labelFor);
    fieldsIn(el)[0]?.setAttribute("aria-invalid", String(wrong));
  });

  return (
    <TightStack
      data-form-field=""
      data-touch-room=""
      onFocusOut={(e: FocusEvent & { currentTarget: HTMLElement }) => {
        // Another window took the focus: the person did not leave the field.
        if (!document.hasFocus()) return;
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        props.onLeave();
      }}
    >
      <SettingLabelText id={labelId} for={labelFor()}>
        {props.field.label}
      </SettingLabelText>
      <Column
        ref={(el: HTMLElement) => {
          setSlot(el);
          props.ref(el);
        }}
      >
        <Switch>
          <Match when={as<TextFormField>(props.field, "text")}>
            {(field) => (
              <NameInput
                autoSelect={props.first}
                placeholder={field().placeholder}
                readOnly={props.readOnly}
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
                readOnly={props.readOnly}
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
          <Match when={as<FigureFormField>(props.field, "whole", "percent")}>
            {(field) => (
              <ThemedNumberInput
                name={labelId}
                min={floor(field())}
                readOnly={props.readOnly}
                formatOptions={field().kind === "percent" ? PERCENT : undefined}
                value={figure}
                onChange={props.onEdit}
              />
            )}
          </Match>
          <Match when={as<DateFormField>(props.field, "date")}>
            <DatePicker readOnly={props.readOnly} value={text()} onChange={props.onEdit} />
          </Match>
          <Match when={as<ChoiceFormField>(props.field, "choice")}>
            {(field) => (
              <SegmentedControl
                options={map(
                  ({ id, label }: FormOption) => ({ value: id, label }),
                  [...field().options],
                )}
                disabled={props.readOnly}
                value={text()}
                onValueChange={props.onEdit}
              />
            )}
          </Match>
          <Match when={as<PickFormField>(props.field, "pick")}>
            {(field) => (
              <Picker
                label={field().label}
                options={field().options}
                picked={props.raw === undefined ? null : text()}
                onPick={props.onEdit}
              />
            )}
          </Match>
        </Switch>
      </Column>
      <FieldMessageBox>
        <Swap
          showing={props.problem === undefined ? "first" : "second"}
          first={<TextSublabel id={hintId}>{props.field.hint}</TextSublabel>}
          second={
            <DangerSublabel id={problemId} aria-live="polite">
              {props.problem}
            </DangerSublabel>
          }
        />
      </FieldMessageBox>
    </TightStack>
  );
};

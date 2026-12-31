// ============================================
// FormDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:field, does:type, does:select, does:pick, does:submit, does:dismiss, data:scalar, role:overlay
//
// A few questions in a small dialog, and one answer. `fields` says what to ask.
// `onSubmit` gets a value for every key, already read: text is trimmed, money is
// integer cents, a choice is one of its ids. TypeScript infers that type from
// `fields`, so no caller reads a blank or a dollar float.
//
// THE MAIN BUTTON IS OFF WHILE A SEND WOULD FAIL, and the words that say why stand
// ONCE. What the caller waits for, `check` (the rule between fields) and a wrong
// field that the person has not left yet stand on the line above the buttons, in
// the quiet colour. Enter puts the cursor in the first wrong field.
//
// AN ERROR STANDS AT ITS FIELD once the person has left it or pressed Enter: a red
// frame, and the words right under it in the error colour (Adlai, 2026-12-25:
// "it's closer to the inputs, and the color indicates it's an error"). They take
// the place of the field's hint, or else the room of the empty line above the
// buttons, so one error does not change the dialog's height. An error waits until
// a press is over, so nothing moves under the pointer.
//
// `onSubmit` ANSWERS: done, or refused with a reason. The reason stands on the
// same line until the next edit, and what was typed stays.
//
// The frame and the wait are `SubmitDialog`'s. For one name, use `NameDialog`.
// ============================================
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { For, Show, createMemo, createUniqueId, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { filter, find, map, some } from "../../fn";
import { SubmitDialog, SubmitReason } from "../../internal/SubmitDialog";
import { createAfterPress } from "../../internal/dom/afterPress";
import { fieldsIn } from "../../internal/dom/nameField";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallGhostButton, SmallOutlinedButton } from "../Button";
import { ClusterRow, DialogFixRow, DialogNoteBox, FieldMessageBox, SpacedStack } from "../Layout";
import { type Phrase, PhraseText } from "../PhraseText";
import { TextSublabel } from "../Text";
import { FormFieldRow } from "./fieldRow";
import {
  type FormDraft,
  type FormFields,
  type FormValues,
  type RawValue,
  type StartsOnOwnOption,
  problemOf,
  problemWithLabel,
  sameRaw,
  startOf,
  usableOf,
} from "./fields";

const FAILED = "Something went wrong, and this may not be saved. Check before you try again.";

/** A button beside the form's own two, e.g. "Import your books". */
export interface FormFix {
  readonly label: string;
  readonly onPress: () => void;
}

export interface FormDialogProps<R extends FormFields> {
  open: boolean;
  /** e.g. "Add a service". */
  title: string;
  /** Names in it can stand out: see `phrase`. */
  subtitle?: Phrase;
  /** The questions, in order. They are read once, when the dialog opens; the
   *  options of a choice stay live. */
  fields: R & StartsOnOwnOption<R>;
  /** One or two sentences under the fields, or words made from the answer so
   *  far. A field that cannot be used yet is undefined there. */
  note?: Phrase | ((draft: FormDraft<R>) => Phrase);
  /** A rule between fields: the reason the answer can't be sent, or undefined.
   *  e.g. "Sell at least one licence." It is pure, and runs only when every
   *  field can be used. */
  check?: (values: FormValues<R>) => string | undefined;
  /** The main button's word, e.g. "Add". */
  action: string;
  /** Why nothing can be sent yet, e.g. "Set your starting balance first." */
  waitingFor?: string;
  /** Buttons beside `waitingFor`. */
  fixes?: readonly FormFix[];
  /** A button under the note that leads to another place, e.g. "Change the value
   *  in Payroll". */
  elsewhere?: FormFix;
  /** The word of the button that gives up, e.g. "Change no others". */
  cancel?: string;
  /** The reader gave up. Not called while a submit runs. */
  onClose: () => void;
  /** Use the values, close the dialog, and answer. */
  onSubmit: (values: FormValues<R>) => Promise<SubmitOutcome>;
}

/** The open dialog. It mounts on each open, so each open starts clean. */
const OpenFormDialog = (props: FormDialogProps<FormFields>): JSX.Element => {
  const reasonId = `form-dialog-${createUniqueId()}`;
  const keys = untrack(() => Object.keys(props.fields));
  const [raw, setRaw] = createSignal<Readonly<Record<string, RawValue>>>(
    untrack(() => Object.fromEntries(map((key: string) => [key, startOf(props.fields[key])], keys))),
  );
  /** The fields whose error may show. */
  const [left, setLeft] = createSignal<ReadonlySet<string>>(new Set());
  const slots = new Map<string, HTMLElement>();
  const afterPress = createAfterPress();
  const submission = createSubmission("FormDialog", FAILED);

  const busy = () => submission.running() || submission.done();
  const problem = (key: string) => problemOf(props.fields[key], raw()[key]);
  /** Each field's answer in `held`, also of a field that is not asked now. */
  const answersIn = (held: Readonly<Record<string, RawValue>>) =>
    Object.fromEntries(map((key: string) => [key, usableOf(props.fields[key], held[key])], keys));
  /** The fields that are asked now. */
  const asked = createMemo(
    () => filter((key: string) => props.fields[key].when?.(answersIn(raw())) ?? true, keys),
    { equals: (a, b) => a.join() === b.join() },
  );
  const wrong = () => find((key: string) => problem(key) !== undefined, asked());
  /** The error shows at the field. */
  const atField = (key: string) => left().has(key) && problem(key) !== undefined;
  const problemIdOf = (key: string) => `${reasonId}-${key}`;
  const leave = (key: string): void => {
    setLeft(new Set([...left(), key]));
  };
  const draft = () => {
    const answers = answersIn(raw());
    return Object.fromEntries(
      map((key: string) => [key, asked().includes(key) ? answers[key] : undefined], keys),
    );
  };
  const note = () => (typeof props.note === "function" ? props.note(draft() as FormDraft<FormFields>) : props.note);

  /** Why it can't be sent yet. */
  const held = createMemo((): string | undefined => {
    if (props.waitingFor !== undefined) return props.waitingFor;
    const key = wrong();
    if (key !== undefined) return problemWithLabel(props.fields[key], raw()[key]);
    // Every field has a value now, which the type of `draft` cannot say.
    return props.check?.(draft() as FormValues<FormFields>);
  });

  /** The wrong field that says itself why nothing can be sent. */
  const speaker = () => {
    const key = props.waitingFor === undefined ? wrong() : undefined;
    return key !== undefined && atField(key) ? key : undefined;
  };
  /** The words of the line above the buttons: only what no field says. */
  const lineWords = () => (busy() || speaker() !== undefined ? undefined : held());
  /** A field without a hint took the room of the empty line. */
  const lineGone = () =>
    lineWords() === undefined &&
    submission.reason() === undefined &&
    some((key: string) => atField(key) && !props.fields[key].hint, asked());

  /** The fields the person changed: a range stops following the others then. */
  const typed = new Set<string>();
  const followed = (held: Readonly<Record<string, RawValue>>) => {
    const answers = answersIn(held);
    return Object.fromEntries(
      map((key: string) => {
        const field = props.fields[key];
        const next =
          field.kind === "moneyRange" && !typed.has(key) ? field.follows?.(answers) : undefined;
        return [key, next ?? held[key]];
      }, keys),
    );
  };

  const edit = (key: string, next: RawValue): void => {
    if (busy() || sameRaw(props.fields[key], raw()[key], next)) return;
    typed.add(key);
    setRaw(followed({ ...raw(), [key]: next }));
    submission.forget();
  };

  const goToFault = (): void => {
    const key = props.waitingFor === undefined ? wrong() : undefined;
    const slot = key === undefined ? undefined : slots.get(key);
    if (key === undefined || slot === undefined) return;
    leave(key);
    // A choice is a group, and the way into it is its tab stop.
    const stop = slot.querySelector<HTMLElement>('[role="radio"][tabindex="0"]');
    (stop ?? fieldsIn(slot)[0])?.focus();
  };

  const submit = (): void => {
    if (held() === undefined)
      void submission.send(() => props.onSubmit(draft() as FormValues<FormFields>));
  };

  return (
    <SubmitDialog
      wide
      title={props.title}
      subtitle={props.subtitle}
      action={props.action}
      cancel={props.cancel}
      held={held()}
      reasonId={speaker() === undefined ? reasonId : problemIdOf(speaker() as string)}
      submission={submission}
      onClose={props.onClose}
      onSubmit={submit}
      onHeldEnter={goToFault}
    >
      <SpacedStack>
        <For each={asked()}>
          {(key, at) => (
            <FormFieldRow
              ref={ownedRef((slot) => slots.set(key, slot))}
              field={props.fields[key]}
              raw={raw()[key]}
              problem={left().has(key) ? problem(key) : undefined}
              problemId={problemIdOf(key)}
              first={at() === 0}
              readOnly={busy()}
              onEdit={(next) => edit(key, next)}
              onLeave={() => afterPress(() => leave(key))}
            />
          )}
        </For>
        <Show when={note()}>
          {(words) => (
            <Show
              when={typeof props.note === "function"}
              fallback={<TextSublabel><PhraseText of={words()} /></TextSublabel>}
            >
              <DialogNoteBox>
                <TextSublabel><PhraseText of={words()} /></TextSublabel>
              </DialogNoteBox>
            </Show>
          )}
        </Show>
        <Show when={props.elsewhere}>
          {(place) => (
            <ClusterRow data-touch-room="">
              <SmallOutlinedButton disabled={busy()} onClick={() => place().onPress()}>
                {place().label}
              </SmallOutlinedButton>
            </ClusterRow>
          )}
        </Show>
        <Show when={!lineGone()}>
          <FieldMessageBox data-form-reason="">
            <SubmitReason asHint id={reasonId} held={lineWords()} submission={submission} />
          </FieldMessageBox>
        </Show>
        <Show when={props.waitingFor !== undefined && props.fixes}>
          {(fixes) => (
            <DialogFixRow data-touch-room="">
              <For each={fixes()}>
                {(fix) => (
                  <SmallGhostButton onClick={() => fix.onPress()}>{fix.label}</SmallGhostButton>
                )}
              </For>
            </DialogFixRow>
          )}
        </Show>
      </SpacedStack>
    </SubmitDialog>
  );
};

/**
 * Ask a few questions, and get one typed answer.
 *
 * @example
 *   <FormDialog
 *     open={adding()}
 *     title="Add a service"
 *     fields={{
 *       name: { kind: "text", label: "Name" },
 *       hours: { kind: "whole", label: "Hours a week", start: 20, min: 1, max: 80 },
 *       rate: { kind: "money", label: "Price an hour", start: 10_000, min: 1 },
 *     }}
 *     action="Add"
 *     onClose={() => setAdding(false)}
 *     onSubmit={async ({ name, hours, rate }) => {
 *       addService(name, hours, rate); // string, number, integer cents
 *       setAdding(false);
 *       return { kind: "done" };
 *     }}
 *   />
 */
export const FormDialog = <const R extends FormFields>(props: FormDialogProps<R>): JSX.Element => (
  <Show when={props.open}>
    {/* The keys and kinds of `R` are the caller's; inside, a field is a field. */}
    <OpenFormDialog {...(props as unknown as FormDialogProps<FormFields>)} />
  </Show>
);

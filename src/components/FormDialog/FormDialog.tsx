// ============================================
// FormDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:field, does:type, does:select, does:pick, does:submit, does:dismiss, data:scalar, role:overlay
//
// A few questions in a small dialog, and one answer. `fields` says what to ask.
// `onSubmit` gets a value for every key, already read: text is trimmed, money is
// integer cents, a choice is one of its ids. TypeScript infers that type from
// `fields`, so no caller reads a blank or a dollar float.
//
// AN ERROR STANDS AT ITS FIELD, and shows when the person leaves the field or
// presses the main button. That press puts the cursor in the first wrong field.
//
// `onSubmit` ANSWERS: done, or refused with a reason. The reason stands above
// the buttons, and what was typed stays. A rule between two fields is such a
// refusal too.
//
// The frame and the wait are `SubmitDialog`'s. For one name, use `NameDialog`.
// ============================================
import { For, type JSX, Show, createSignal, createUniqueId, untrack } from "solid-js";
import { find, map, some } from "../../fn";
import { SubmitDialog } from "../../internal/SubmitDialog";
import { fieldsIn } from "../../internal/dom/nameField";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallGhostButton } from "../Button";
import { DialogFixRow, FieldMessageBox, SpacedStack } from "../Layout";
import { DangerSublabel, TextSublabel } from "../Text";
import { FormFieldRow } from "./fieldRow";
import {
  type FormDraft,
  type FormFields,
  type FormValues,
  type RawValue,
  type StartsOnOwnOption,
  problemOf,
  startOf,
  usableOf,
} from "./fields";

const FAILED = "Something went wrong, and this may not be saved. Check before you try again.";

/** One way to end the wait, e.g. "Import your books". */
export interface FormFix {
  readonly label: string;
  readonly onPress: () => void;
}

export interface FormDialogProps<R extends FormFields> {
  open: boolean;
  /** e.g. "Add a service". */
  title: string;
  subtitle?: string;
  /** The questions, in order. They are read once, when the dialog opens; the
   *  options of a choice stay live. */
  fields: R & StartsOnOwnOption<R>;
  /** One or two sentences under the fields, or words made from the answer so
   *  far. A field that cannot be used yet is undefined there. */
  note?: string | ((draft: FormDraft<R>) => string);
  /** The main button's word, e.g. "Add". */
  action: string;
  /** Why nothing can be sent yet, e.g. "Set your starting balance first." */
  waitingFor?: string;
  /** Buttons beside `waitingFor`. */
  fixes?: readonly FormFix[];
  /** The reader gave up. Not called while a submit runs. */
  onClose: () => void;
  /** Use the values, close the dialog, and answer. */
  onSubmit: (values: FormValues<R>) => Promise<SubmitOutcome>;
}

/** The open dialog. It mounts on each open, so each open starts clean. */
const OpenFormDialog = (props: FormDialogProps<FormFields>): JSX.Element => {
  const messageId = `form-dialog-${createUniqueId()}`;
  const keys = untrack(() => Object.keys(props.fields));
  const [raw, setRaw] = createSignal<Readonly<Record<string, RawValue>>>(
    untrack(() => Object.fromEntries(map((key: string) => [key, startOf(props.fields[key])], keys))),
  );
  /** The fields whose error may show. */
  const [left, setLeft] = createSignal<ReadonlySet<string>>(new Set());
  const slots = new Map<string, HTMLElement>();
  const submission = createSubmission("FormDialog", FAILED);

  const busy = () => submission.running() || submission.done();
  const problem = (key: string) => problemOf(props.fields[key], raw()[key]);
  const draft = () =>
    Object.fromEntries(map((key: string) => [key, usableOf(props.fields[key], raw()[key])], keys));
  const note = () => (typeof props.note === "function" ? props.note(draft()) : props.note);

  const edit = (key: string, next: RawValue): void => {
    if (busy() || raw()[key] === next) return;
    setRaw({ ...raw(), [key]: next });
  };

  const submit = (): void => {
    if (busy() || props.waitingFor !== undefined) return;
    if (!some((key: string) => problem(key) !== undefined, keys)) {
      // Every field has a value now, which the types of `draft` cannot say.
      void submission.send(() => props.onSubmit(draft() as FormValues<FormFields>));
      return;
    }
    setLeft(new Set(keys));
    const wrong = find((key: string) => problem(key) !== undefined, keys);
    const slot = wrong === undefined ? undefined : slots.get(wrong);
    if (slot !== undefined) fieldsIn(slot)[0]?.focus();
  };

  return (
    <SubmitDialog
      title={props.title}
      subtitle={props.subtitle}
      action={props.action}
      ready={!busy() && props.waitingFor === undefined}
      submission={submission}
      onClose={props.onClose}
      onSubmit={submit}
      foot={
        <FieldMessageBox id={messageId}>
          <Show
            when={submission.reason()}
            fallback={
              <>
                <TextSublabel role="status">{props.waitingFor}</TextSublabel>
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
              </>
            }
          >
            {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
          </Show>
        </FieldMessageBox>
      }
    >
      <SpacedStack>
        <For each={keys}>
          {(key, at) => (
            <FormFieldRow
              ref={(slot) => slots.set(key, slot)}
              field={props.fields[key]}
              raw={raw()[key]}
              problem={left().has(key) ? problem(key) : undefined}
              first={at() === 0}
              readOnly={busy()}
              onEdit={(next) => edit(key, next)}
              onLeave={() => setLeft(new Set([...left(), key]))}
            />
          )}
        </For>
        <Show when={note()}>{(words) => <TextSublabel>{words()}</TextSublabel>}</Show>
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

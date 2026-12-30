// ============================================
// NameDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:field, does:type, does:submit, does:dismiss, data:text, role:overlay
//
// One question: what is it called? A small dialog with one name field.
//
// `onSubmit` gets the trimmed name and ANSWERS: done, or refused with a reason.
// The dialog shows the reason until the next edit, and keeps what was typed.
// While the name is blank the button is off, and the same line says so.
//
// The frame and the wait are `SubmitDialog`'s. For more than one question, use
// `FormDialog`.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show, createUniqueId } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { NameInput } from "../Inputs";
import { FieldMessageBox, NarrowStack } from "../Layout";
import { TextBody } from "../Text";
import { SubmitDialog, SubmitReason } from "../../internal/SubmitDialog";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";

const FAILED = "Something went wrong, and the name may not be saved. Check before you try again.";

export interface NameDialogProps {
  open: boolean;
  /** e.g. "Name your scenario". */
  title: string;
  /** One or two sentences above the field. */
  note?: string;
  /** e.g. "Company name". */
  fieldLabel: string;
  /** A name to start from. It opens selected, so typing replaces it. */
  proposed?: string;
  placeholder?: string;
  /** The submit button's words, e.g. "Add". */
  action: string;
  /** Why the name can't be sent yet, e.g. "Signing you in…". */
  waitingFor?: string;
  /** The reader gave up. Not called while a submit runs. */
  onClose: () => void;
  /** Use the trimmed name, close the dialog, and answer. */
  onSubmit: (name: string) => Promise<SubmitOutcome>;
}

/** The open dialog. It mounts on each open, so each open starts clean. */
const OpenNameDialog: Component<NameDialogProps> = (props) => {
  const messageId = `name-dialog-${createUniqueId()}`;
  const [typed, setTyped] = createSignal(props.proposed ?? "");
  const submission = createSubmission("NameDialog", FAILED);

  const busy = () => submission.running() || submission.done();
  const name = () => typed().trim();
  /** Why it can't be sent yet. */
  const held = () =>
    props.waitingFor ?? (name() === "" ? `${props.fieldLabel}: fill this in.` : undefined);

  const submit = (): void => {
    if (held() === undefined) void submission.send(() => props.onSubmit(name()));
  };

  return (
    <SubmitDialog
      title={props.title}
      action={props.action}
      held={held()}
      reasonId={messageId}
      submission={submission}
      onClose={props.onClose}
      onSubmit={submit}
    >
      <NarrowStack data-touch-room="">
        <Show when={props.note}>{(words) => <TextBody>{words()}</TextBody>}</Show>
        <NameInput
          label={props.fieldLabel}
          autoSelect
          aria-describedby={attrValue(messageId)}
          placeholder={props.placeholder}
          readonly={busy()}
          value={typed()}
          onInput={(e) => {
            setTyped(e.currentTarget.value);
            submission.forget();
          }}
        />
        <FieldMessageBox>
          <SubmitReason id={messageId} held={busy() ? undefined : held()} submission={submission} />
        </FieldMessageBox>
      </NarrowStack>
    </SubmitDialog>
  );
};

/**
 * Ask for one name.
 *
 * @example
 *   <NameDialog
 *     open={adding()}
 *     title="Add company"
 *     fieldLabel="Company name"
 *     action="Add"
 *     onClose={() => setAdding(false)}
 *     onSubmit={createCompany}
 *   />
 */
export const NameDialog: Component<NameDialogProps> = (props) => (
  <Show when={props.open}>
    <OpenNameDialog {...props} />
  </Show>
);

// ============================================
// NameDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:field, does:type, does:submit, does:dismiss, data:text, role:overlay
//
// One question: what is it called? A small dialog with one name field.
//
// `onSubmit` gets the trimmed name and ANSWERS: done, or refused with a reason.
// The dialog shows the reason and keeps what was typed.
//
// WHILE IT RUNS THE DIALOG STAYS. The page cannot take the request back, and a
// closed dialog could not show a refusal. So Cancel is off, and Escape, the ×
// and a click outside do nothing until the answer comes.
//
// AFTER "DONE" the button stays busy until the caller closes the dialog or the
// page loads again, so one name is never sent twice.
// ============================================
import { type Component, Show, createSignal, createUniqueId } from "solid-js";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { NameInput } from "../Inputs";
import { FieldMessageBox, NarrowStack, SpacedClusterRow } from "../Layout";
import { SmallModal } from "../Modal";
import { DangerSublabel, TextBody, TextSublabel } from "../Text";
import { BusyWord } from "../../internal/BusyWord";
import "../../internal/style/settingTouch.css";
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
  const ready = () => !busy() && name() !== "" && props.waitingFor === undefined;

  const submit = (): void => {
    if (ready()) void submission.send(() => props.onSubmit(name()));
  };
  const close = (): void => {
    if (!submission.running()) props.onClose();
  };

  return (
    <SmallModal
      open
      onClose={close}
      onSubmit={submit}
      title={props.title}
      footer={
        <SpacedClusterRow data-touch-room="">
          <SmallGhostButton disabled={submission.running()} onClick={close}>
            Cancel
          </SmallGhostButton>
          <SmallPrimaryButton type="submit" disabled={!ready()} aria-busy={busy() || undefined}>
            <BusyWord word={props.action} busy={busy()} />
          </SmallPrimaryButton>
        </SpacedClusterRow>
      }
    >
      <NarrowStack data-touch-room="">
        <Show when={props.note}>{(words) => <TextBody>{words()}</TextBody>}</Show>
        <NameInput
          label={props.fieldLabel}
          autoSelect
          aria-describedby={messageId}
          placeholder={props.placeholder}
          readOnly={busy()}
          value={typed()}
          onInput={(e) => setTyped(e.currentTarget.value)}
        />
        <FieldMessageBox id={messageId}>
          <Show
            when={submission.reason()}
            fallback={<TextSublabel role="status">{props.waitingFor}</TextSublabel>}
          >
            {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
          </Show>
        </FieldMessageBox>
      </NarrowStack>
    </SmallModal>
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

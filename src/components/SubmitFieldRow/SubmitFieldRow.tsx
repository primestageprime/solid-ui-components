// ============================================
// SubmitFieldRow — Composite (Depth 3)
// Tags: shows:field, shows:button, does:type, does:submit, data:text, role:row
//
// One question and its button, in a settings page: who is it for, "Invite". The
// button stands directly after the field, and goes under it on a narrow screen.
//
// THE BUTTON IS OFF WHILE A SEND WOULD FAIL. A blank field needs no words. For
// any other text, `check` gives the reason, and it stands in the hint's place.
//
// `onSubmit` gets the trimmed text and ANSWERS. Done: the field is empty again,
// ready for the next one. Refused: the reason stands until the next edit, and
// what was typed stays.
//
// For a name in a dialog, use `NameDialog`. To type an exact word before
// something is deleted, use `TypeToConfirm`.
// ============================================
import { type Component, batch, createSignal } from "solid-js";
import { AnsweredRow } from "../../internal/AnsweredRow";
import { BusyWord } from "../../internal/BusyWord";
import { SubmitForm } from "../../internal/SubmitForm";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallPrimaryButton } from "../Button";
import { NameInput } from "../Inputs";
import { SettingFieldBox } from "../Layout";
import { TextSublabel } from "../Text";

const FAILED = "Something went wrong, and this may not be done. Check before you try again.";

export interface SubmitFieldRowProps {
  /** What it asks. It names the field. */
  label: string;
  /** One line under the field. A reason takes its place. */
  hint?: string;
  placeholder?: string;
  /** The button's word, e.g. "Invite". */
  action: string;
  /** Why this text can't be sent, or undefined when it can. It gets the trimmed
   *  text, never blank. It is pure. */
  check?: (text: string) => string | undefined;
  /** Use the trimmed text, and answer. */
  onSubmit: (text: string) => Promise<SubmitOutcome>;
}

/**
 * A text field with its button, in a `SettingsSection`.
 *
 * @example
 *   <SubmitFieldRow
 *     label="Who is it for?"
 *     hint="The link works once."
 *     placeholder="Ana, bookkeeping"
 *     action="Create invite link"
 *     onSubmit={createInvite}
 *   />
 */
export const SubmitFieldRow: Component<SubmitFieldRowProps> = (props) => {
  const [typed, setTyped] = createSignal("");
  const submission = createSubmission("SubmitFieldRow", FAILED);
  let news: HTMLElement | undefined;

  const text = () => typed().trim();
  const wrong = () => (text() === "" ? undefined : props.check?.(text()));
  const ready = () => !submission.running() && text() !== "" && wrong() === undefined;

  const submit = async (): Promise<void> => {
    if (!ready()) return;
    const sending = text();
    submission.rearm();
    await submission.send(() => props.onSubmit(sending));
    if (!submission.done()) return;
    setTyped("");
    // The button is off now, so the focus has no place there.
    const at = document.activeElement;
    if (at === document.body || at?.matches(":disabled")) news?.focus();
  };

  return (
    <SubmitForm onSubmit={() => void submit()}>
      <AnsweredRow
        label={props.label}
        hint={props.hint}
        problem={submission.reason() ?? wrong()}
      >
        <SettingFieldBox>
          <NameInput
            placeholder={props.placeholder}
            readOnly={submission.running()}
            value={typed()}
            onInput={(e) => {
              const next = e.currentTarget.value;
              batch(() => {
                setTyped(next);
                submission.rearm();
              });
            }}
          />
        </SettingFieldBox>
        <SmallPrimaryButton
          type="submit"
          disabled={!ready()}
          aria-busy={submission.running() || undefined}
        >
          <BusyWord word={props.action} busy={submission.running()} />
        </SmallPrimaryButton>
        <TextSublabel
          role="status"
          tabIndex={-1}
          ref={(el: HTMLElement) => {
            news = el;
          }}
        >
          {submission.done() ? "Done." : ""}
        </TextSublabel>
      </AnsweredRow>
    </SubmitForm>
  );
};

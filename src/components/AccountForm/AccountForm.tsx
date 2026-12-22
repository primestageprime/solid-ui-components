// ============================================
// AccountForm — Composite (Depth 3)
// Tags: shows:panel, shows:field, does:type, does:select, does:submit, does:dismiss, data:text, role:section
//
// The name and the kind of one account, new or on file.
//
// THE DRAFT STARTS ONCE for each account. Data that arrives later never writes
// over what a person types. Another account starts another draft.
//
// EVERY MESSAGE STANDS LAST, under the buttons. A warning that comes while a
// person types moves nothing in the form.
//
// `onSave` ANSWERS: done, or refused with a reason. The form shows the reason
// and keeps the draft. The caller closes the form.
//
// The form takes the focus when it opens: on a phone it is under the list, out
// of view. So draw it when a person opens an account, not with the page.
// ============================================
import { type Component, Show, createSignal, createUniqueId, onMount } from "solid-js";
import { map } from "../../fn";
import { BusyWord } from "../../internal/BusyWord";
import { SubmitForm } from "../../internal/SubmitForm";
import "../../internal/style/settingTouch.css";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { NameInput } from "../Inputs";
import { FieldMessageBox, SpacedClusterRow, SpacedStack } from "../Layout";
import { SegmentedControl } from "../SegmentedControl";
import { SettingRow, SettingsSection } from "../SettingsSection";
import { DangerSublabel, WarningSublabel } from "../Text";

const FAILED =
  "Something went wrong, and the account may not be saved. Check before you try again.";

/** What a person can change. */
export interface AccountDraft {
  /** Trimmed. */
  readonly name: string;
  /** The id of an `AccountKind`. */
  readonly kind: string;
}

export interface EditedAccount extends AccountDraft {
  readonly id: string;
}

export interface AccountKind {
  readonly id: string;
  readonly label: string;
}

export interface AccountFormProps {
  /** The account on file, or null for a new one. */
  account: EditedAccount | null;
  /** The kinds to pick from. A new account starts with the first. */
  kinds: readonly AccountKind[];
  /** Why this name can't be used, in words. Undefined when it can. */
  nameProblem?: (name: string) => string | undefined;
  onCancel: () => void;
  /** Save the draft, close the form, and answer. */
  onSave: (draft: AccountDraft) => Promise<SubmitOutcome>;
}

/** The form of one account. It mounts once for each account. */
const OneAccountForm: Component<AccountFormProps> = (props) => {
  const messageId = `account-form-${createUniqueId()}`;
  const [typed, setTyped] = createSignal(props.account?.name ?? "");
  const [kind, setKind] = createSignal(props.account?.kind ?? props.kinds[0]?.id ?? "");
  const submission = createSubmission("AccountForm", FAILED);
  let field: HTMLInputElement | undefined;
  onMount(() => field?.focus());

  const isNew = () => props.account === null;
  const name = () => typed().trim();
  const problem = () => (name() === "" ? undefined : props.nameProblem?.(name()));
  const changed = () =>
    props.account === null || name() !== props.account.name || kind() !== props.account.kind;
  const busy = () => submission.running() || submission.done();
  const ready = () => !busy() && name() !== "" && problem() === undefined && changed();

  const save = (): void => {
    if (ready()) void submission.send(() => props.onSave({ name: name(), kind: kind() }));
  };

  return (
    <SubmitForm onSubmit={save}>
      <SettingsSection title={isNew() ? "New account" : "Edit account"}>
        <SettingRow label="Name">
          <NameInput
            ref={(el: HTMLInputElement) => {
              field = el;
            }}
            placeholder="Account name"
            aria-describedby={messageId}
            aria-invalid={problem() !== undefined || undefined}
            readOnly={busy()}
            value={typed()}
            onInput={(e) => setTyped(e.currentTarget.value)}
          />
        </SettingRow>
        <SettingRow label="Kind">
          <SegmentedControl
            options={map(({ id, label }: AccountKind) => ({ value: id, label }), [...props.kinds])}
            value={kind()}
            disabled={busy()}
            onValueChange={setKind}
          />
        </SettingRow>
        <SpacedStack>
          <SpacedClusterRow data-touch-room="">
            <SmallPrimaryButton type="submit" disabled={!ready()} aria-busy={busy() || undefined}>
              <BusyWord word={isNew() ? "Add" : "Save"} busy={busy()} />
            </SmallPrimaryButton>
            <SmallGhostButton disabled={busy()} onClick={() => props.onCancel()}>
              Cancel
            </SmallGhostButton>
          </SpacedClusterRow>
          <FieldMessageBox id={messageId}>
            <WarningSublabel role="status">{problem()}</WarningSublabel>
            <Show when={problem() === undefined && submission.reason()}>
              {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
            </Show>
          </FieldMessageBox>
        </SpacedStack>
      </SettingsSection>
    </SubmitForm>
  );
};

/**
 * The name and the kind of one account.
 *
 * @example
 *   <AccountForm
 *     account={editing()}
 *     kinds={[{ id: "cash", label: "Cash" }, { id: "card", label: "Card" }]}
 *     nameProblem={(name) => collisionWords(name)}
 *     onCancel={close}
 *     onSave={saveAccount}
 *   />
 */
export const AccountForm: Component<AccountFormProps> = (props) => (
  <Show when={props.account === null ? "new" : `id ${props.account.id}`} keyed>
    {(_) => <OneAccountForm {...props} />}
  </Show>
);

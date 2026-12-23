// ============================================
// AccountSection — Composite (Depth 3)
// Tags: shows:panel, shows:field, shows:money, shows:button, does:type, does:select, does:submit, data:grouped, role:section
//
// The one account that a company has, as a part of its settings page: the name
// and the kind to edit, where it came from and its balances to read, and Delete.
// With no account, the same two fields add one.
//
// A FIELD FOLLOWS THE ACCOUNT ON FILE UNTIL A PERSON CHANGES IT. From then on,
// data that arrives never writes over it. Save works only when the fields differ
// from what is on file, and Cancel goes back to it.
//
// DELETE TAKES TWO STEPS in one place, so nothing moves. "Keep" stands where
// "Delete" was, and as wide, so a double press keeps the account.
//
// `onSave` and `onDelete` ANSWER: done, or refused with a reason that stands
// under the button. A refused save keeps what was typed.
// ============================================
import {
  type Component,
  Show,
  batch,
  createEffect,
  createSignal,
  createUniqueId,
  on,
} from "solid-js";
import { map } from "../../fn";
import { BusyWord } from "../../internal/BusyWord";
import { claimEscape } from "../../internal/claimEscape";
import { SubmitForm } from "../../internal/SubmitForm";
import { Swap } from "../../internal/Swap";
import { formatCents } from "../../internal/format/cents";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { SmallDangerButton, SmallGhostButton, SmallOutlinedButton, SmallPrimaryButton } from "../Button";
import { NameInput } from "../Inputs";
import { FieldMessageBox, SpacedClusterRow, TightStack } from "../Layout";
import { ReservedWidth } from "../ReservedWidth";
import { SegmentedControl } from "../SegmentedControl";
import { SettingRow, SettingsSection } from "../SettingsSection";
import { DangerSublabel, TextBody, TextSublabel } from "../Text";

const NOT_SAVED =
  "Something went wrong, and the account may not be saved. Check before you try again.";
const NOT_DELETED =
  "Something went wrong, and the account may not be deleted. Check before you try again.";

/** What a person can change. */
export interface AccountDraft {
  /** Trimmed. */
  readonly name: string;
  /** The id of an `AccountKind`. */
  readonly kind: string;
}

/** What the bank said, and when. */
export interface BankFigure {
  /** Integer cents. */
  readonly cents: number;
  /** The day, in the reader's date format ("Oct 20, 2026"). */
  readonly asOf: string;
}

/** The account on file. */
export interface HeldAccount extends AccountDraft {
  readonly id: string;
  /** Where it came from, e.g. "QuickBooks" or "Added by hand". */
  readonly origin: string;
  /** Integer cents. It can be negative. */
  readonly balanceCents: number;
  readonly bank?: BankFigure;
}

export interface AccountKind {
  readonly id: string;
  readonly label: string;
}

export interface AccountSectionProps {
  /** The heading. "Account" when absent. A page with several accounts gives each
   *  one its name. */
  title?: string;
  /** The account on file, or null when the company has none. */
  account: HeldAccount | null;
  /** The kinds to pick from. A new account starts with the first. */
  kinds: readonly AccountKind[];
  /** One line under the balance, e.g. where to change it. */
  balanceNote?: string;
  /** Add or save the account, and answer. */
  onSave: (draft: AccountDraft) => Promise<SubmitOutcome>;
  /** Delete the account, and answer. */
  onDelete: () => Promise<SubmitOutcome>;
}

const same = (a: AccountDraft, b: AccountDraft | null | undefined): boolean =>
  b !== null && b !== undefined && a.name === b.name && a.kind === b.kind;

/**
 * The one account of a company, in its settings page.
 *
 * @example
 *   <AccountSection
 *     account={cashAccount()}
 *     kinds={[{ id: "cash", label: "Cash" }, { id: "card", label: "Card" }]}
 *     balanceNote="Set the starting balance under Forecast."
 *     onSave={saveAccount}
 *     onDelete={removeAccount}
 *   />
 */
export const AccountSection: Component<AccountSectionProps> = (props) => {
  const id = `account-${createUniqueId()}`;
  /** What a person changed. Undefined: the field follows the account on file. */
  const [typedName, setTypedName] = createSignal<string>();
  const [pickedKind, setPickedKind] = createSignal<string>();
  /** What the last save sent, until the account on file moves. */
  const [sent, setSent] = createSignal<AccountDraft>();
  const [asking, setAsking] = createSignal(false);
  const [inQuestion, setInQuestion] = createSignal(false);
  const [news, setNews] = createSignal("");
  const saving = createSubmission("AccountSection", NOT_SAVED);
  const deleting = createSubmission("AccountSection", NOT_DELETED);
  let message: HTMLDivElement | undefined;
  let remove: HTMLButtonElement | undefined;
  let keep: HTMLButtonElement | undefined;

  const shownName = () => typedName() ?? props.account?.name ?? "";
  const kind = () => pickedKind() ?? props.account?.kind ?? props.kinds[0]?.id ?? "";
  const draft = (): AccountDraft => ({ name: shownName().trim(), kind: kind() });
  const deletingNow = () => deleting.running() || deleting.done();
  const busy = () => saving.running() || deletingNow();
  const base = (): AccountDraft => {
    const { name, kind: picked } = sent() ??
      props.account ?? { name: "", kind: props.kinds[0]?.id ?? "" };
    return { name, kind: picked };
  };
  const changed = () => !busy() && !same(draft(), base());
  const ready = () => changed() && draft().name !== "";

  const followFile = (): void => {
    setTypedName(undefined);
    setPickedKind(undefined);
  };
  /** The control that had the focus is off or gone: the news takes it. */
  const focusNews = (): void => {
    if (document.activeElement === document.body) message?.focus();
  };

  createEffect(
    on(
      () => [props.account?.id, props.account?.name, props.account?.kind] as const,
      ([now], before) => {
        const was = before?.[0];
        batch(() => {
          setSent(undefined);
          const gone = was !== undefined && was !== now;
          if (gone || same(draft(), props.account)) followFile();
          if (!gone) return;
          saving.rearm();
          setNews(deletingNow() ? `Deleted ${before?.[1]}.` : "");
          deleting.rearm();
          setAsking(false);
        });
        if (was !== undefined && now === undefined) queueMicrotask(focusNews);
      },
    ),
  );

  /** A person changed a field: the last answer is about another draft. */
  const edit = (change: () => void): void => {
    change();
    setNews("");
    if (!saving.running()) saving.rearm();
  };

  const cancel = (): void => {
    edit(() => {
      setTypedName(sent()?.name);
      setPickedKind(sent()?.kind);
    });
    setNews("Changes dropped.");
    // Cancel goes off now, so it cannot keep the focus.
    message?.focus();
  };

  const save = async (): Promise<void> => {
    if (!ready()) return;
    const sending = draft();
    const words = props.account === null ? "Added." : "Saved.";
    saving.rearm();
    setNews("");
    await saving.send(() => props.onSave(sending));
    if (!saving.done()) return;
    if (!same(sending, props.account)) setSent(sending);
    setNews(words);
    focusNews();
  };

  const stepBack = (): void => {
    setAsking(false);
    remove?.focus();
  };
  claimEscape(() => asking() && inQuestion() && !busy(), stepBack);
  const run = async (): Promise<void> => {
    if (busy()) return;
    await deleting.send(() => props.onDelete());
    if (deleting.reason() !== undefined) stepBack();
  };

  return (
    <SubmitForm onSubmit={() => void save()}>
      <SettingsSection title={props.title ?? "Account"}>
        <SettingRow label="Name">
          <NameInput
            placeholder="Account name"
            readOnly={busy()}
            value={shownName()}
            onInput={(e) => edit(() => setTypedName(e.currentTarget.value))}
          />
        </SettingRow>
        <SettingRow label="Kind">
          <SegmentedControl
            options={map(
              ({ id: value, label }: AccountKind) => ({ value, label }),
              [...props.kinds],
            )}
            value={kind()}
            disabled={busy()}
            onValueChange={(next) => edit(() => setPickedKind(next))}
          />
        </SettingRow>
        <Show when={props.account}>
          {(account) => (
            <>
              <SettingRow label="Source">
                <TextBody>{account().origin}</TextBody>
              </SettingRow>
              <SettingRow label="Balance" hint={props.balanceNote}>
                <TextBody>{formatCents(account().balanceCents)}</TextBody>
              </SettingRow>
              <Show when={account().bank}>
                {(bank) => (
                  <SettingRow label="Bank balance">
                    <TextBody>{`${formatCents(bank().cents)} as of ${bank().asOf}`}</TextBody>
                  </SettingRow>
                )}
              </Show>
            </>
          )}
        </Show>
        <TightStack>
          <SpacedClusterRow data-touch-room="">
            <SmallPrimaryButton
              type="submit"
              disabled={!ready()}
              aria-busy={saving.running() || undefined}
            >
              <BusyWord word={props.account === null ? "Add" : "Save"} busy={saving.running()} />
            </SmallPrimaryButton>
            <SmallGhostButton disabled={!changed()} onClick={cancel}>
              Cancel
            </SmallGhostButton>
          </SpacedClusterRow>
          <FieldMessageBox
            tabIndex={-1}
            ref={(el: HTMLDivElement) => {
              message = el;
            }}
          >
            <TextSublabel role="status">{news()}</TextSublabel>
            <Show when={saving.reason()}>
              {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
            </Show>
          </FieldMessageBox>
        </TightStack>
        <Show when={props.account}>
          {(account) => (
            <TightStack>
              <SettingRow label="Delete account">
                <Swap
                  showing={asking() ? "second" : "first"}
                  first={
                    <SmallDangerButton
                      ref={(el: HTMLButtonElement) => {
                        remove = el;
                      }}
                      aria-label={`Delete ${account().name}`}
                      disabled={busy()}
                      onClick={() => {
                        setAsking(true);
                        keep?.focus();
                      }}
                    >
                      Delete
                    </SmallDangerButton>
                  }
                  second={
                    <SpacedClusterRow
                      onFocusIn={() => setInQuestion(true)}
                      onFocusOut={() => setInQuestion(false)}
                    >
                      <SmallOutlinedButton
                        ref={(el: HTMLButtonElement) => {
                          keep = el;
                        }}
                        aria-label={`Keep ${account().name}`}
                        aria-describedby={`${id}-question`}
                        disabled={busy()}
                        onClick={stepBack}
                      >
                        <ReservedWidth widest="Delete">Keep</ReservedWidth>
                      </SmallOutlinedButton>
                      <SmallDangerButton
                        aria-label={`Delete ${account().name} now`}
                        aria-busy={deletingNow() || undefined}
                        disabled={busy()}
                        onClick={() => void run()}
                      >
                        <BusyWord word="Delete" busy={deletingNow()} />
                      </SmallDangerButton>
                    </SpacedClusterRow>
                  }
                />
              </SettingRow>
              <Swap
                showing={asking() ? "second" : "first"}
                first={
                  <TextSublabel>{`Takes ${account().name} out of this company.`}</TextSublabel>
                }
                second={
                  <DangerSublabel id={`${id}-question`}>{`Delete ${account().name}?`}</DangerSublabel>
                }
              />
              <Show when={deleting.reason()}>
                {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
              </Show>
            </TightStack>
          )}
        </Show>
      </SettingsSection>
    </SubmitForm>
  );
};

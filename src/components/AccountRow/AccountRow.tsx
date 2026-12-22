// ============================================
// AccountRow — Composite (Depth 3)
// Tags: shows:card, shows:money, shows:text, shows:button, does:select, does:click, data:scalar, role:row
//
// One account in a list: its name, its kind and where it came from, what the
// bank said, and its balance.
//
// NO CONTROL IS INSIDE ANOTHER. With `onEdit`, one button covers the card behind
// its text (`CardSelectButton`), and the delete button stands on top of it. With
// neither `onEdit` nor `onDelete` the row is for reading only.
//
// DELETE TAKES TWO STEPS in the room the row already has. The question takes the
// place of the kind, and the two answers take the place of the balance, so no
// row moves. "Keep" stands where the delete button was, so a double press keeps
// the account.
//
// `onDelete` ANSWERS: done, or refused with a reason that the row shows. After
// "done" the row stays busy until the caller takes it out of the list.
// ============================================
import { type Component, Show, createSignal, createUniqueId } from "solid-js";
import { BusyWord } from "../../internal/BusyWord";
import { Swap } from "../../internal/Swap";
import { formatCents } from "../../internal/format/cents";
import "../../internal/style/settingTouch.css";
import {
  type SubmitOutcome,
  createSubmission,
} from "../../internal/submission";
import {
  CardSelectButton,
  SmallDangerButton,
  SmallGhostButton,
  SmallOutlinedButton,
} from "../Button";
import { Icon } from "../Icon";
import {
  ClusterRow,
  ContentStack,
  SpacedClusterRow,
  SpreadRow,
  TightStack,
} from "../Layout";
import { CompactSurface, SelectableRowSurface } from "../Surface";
import {
  DangerSublabel,
  PrimaryEmphasisBody,
  RowFigure,
  CardSublabel,
} from "../Text";

const FAILED =
  "Something went wrong, and the account may not be deleted. Check before you try again.";

/** What the bank said, and when. */
export interface BankFigure {
  /** Integer cents. */
  readonly cents: number;
  /** The day, in the reader's date format ("Oct 20, 2026"). */
  readonly asOf: string;
}

export interface AccountRowProps {
  name: string;
  /** e.g. "Cash". */
  kind: string;
  /** Where the account came from, e.g. "QuickBooks" or "Added by hand". */
  origin: string;
  /** Integer cents. It can be negative. */
  balanceCents: number;
  bank?: BankFigure;
  /** The account is open in the form beside the list. */
  selected?: boolean;
  /** Open the account. Omit it for a row that nobody can edit. */
  onEdit?: () => void;
  /** Delete the account, and answer. Omit it for a row that nobody can delete. */
  onDelete?: () => Promise<SubmitOutcome>;
}

/**
 * One account in a list.
 *
 * @example
 *   <AccountRow
 *     name="Cash"
 *     kind="Cash"
 *     origin="QuickBooks"
 *     balanceCents={123_400}
 *     bank={{ cents: 123_400, asOf: "Oct 20, 2026" }}
 *     selected={editing() === account.id}
 *     onEdit={() => setEditing(account.id)}
 *     onDelete={() => removeAccount(account.id)}
 *   />
 */
export const AccountRow: Component<AccountRowProps> = (props) => {
  const id = `account-${createUniqueId()}`;
  const [asking, setAsking] = createSignal(false);
  const submission = createSubmission("AccountRow", FAILED);
  let remove: HTMLButtonElement | undefined;
  let keep: HTMLButtonElement | undefined;

  const busy = () => submission.running() || submission.done();
  const ask = (): void => {
    setAsking(true);
    keep?.focus();
  };
  const stepBack = (): void => {
    setAsking(false);
    remove?.focus();
  };
  const run = async (): Promise<void> => {
    if (props.onDelete === undefined) return;
    await submission.send(props.onDelete);
    if (submission.reason() !== undefined) stepBack();
  };

  const body = () => (
    <TightStack>
      <SpreadRow>
        <ContentStack>
          <PrimaryEmphasisBody id={`${id}-name`}>
            {props.name}
          </PrimaryEmphasisBody>
          <Swap
            showing={asking() ? "second" : "first"}
            first={
              <CardSublabel
                id={`${id}-kind`}
              >{`${props.kind} · ${props.origin}`}</CardSublabel>
            }
            second={
              <Show when={props.onDelete}>
                <DangerSublabel id={`${id}-question`}>
                  Delete this account?
                </DangerSublabel>
              </Show>
            }
          />
          <Show when={props.bank}>
            {(bank) => (
              <CardSublabel id={`${id}-bank`}>
                {`Bank: ${formatCents(bank().cents)} as of ${bank().asOf}`}
              </CardSublabel>
            )}
          </Show>
        </ContentStack>
        <Swap
          atEnd
          showing={asking() ? "second" : "first"}
          first={
            <ClusterRow data-touch-room="">
              <RowFigure
                id={`${id}-balance`}
                tone={props.balanceCents < 0 ? "danger" : undefined}
              >
                {formatCents(props.balanceCents)}
              </RowFigure>
              <Show when={props.onDelete}>
                <SmallGhostButton
                  ref={(el: HTMLButtonElement) => {
                    remove = el;
                  }}
                  aria-label={`Delete ${props.name}`}
                  onClick={ask}
                >
                  <Icon name="trash" size="sm" />
                </SmallGhostButton>
              </Show>
            </ClusterRow>
          }
          second={
            <Show when={props.onDelete}>
              <SpacedClusterRow
                data-touch-room=""
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key !== "Escape" || busy()) return;
                  e.stopPropagation();
                  stepBack();
                }}
              >
                <SmallDangerButton
                  aria-label={`Delete ${props.name} now`}
                  aria-busy={busy() || undefined}
                  disabled={busy()}
                  onClick={() => void run()}
                >
                  <BusyWord word="Delete" busy={busy()} />
                </SmallDangerButton>
                <SmallOutlinedButton
                  ref={(el: HTMLButtonElement) => {
                    keep = el;
                  }}
                  aria-label={`Keep ${props.name}`}
                  aria-describedby={`${id}-question`}
                  disabled={busy()}
                  onClick={stepBack}
                >
                  Keep
                </SmallOutlinedButton>
              </SpacedClusterRow>
            </Show>
          }
        />
      </SpreadRow>
      <Show when={submission.reason()}>
        {(words) => <DangerSublabel role="alert">{words()}</DangerSublabel>}
      </Show>
    </TightStack>
  );

  return (
    <Show
      when={props.onEdit}
      fallback={
        <CompactSurface
          role="group"
          aria-labelledby={`${id}-name`}
          data-account-row=""
        >
          {body()}
        </CompactSurface>
      }
    >
      <SelectableRowSurface
        role="group"
        aria-labelledby={`${id}-name`}
        active={props.selected}
        data-account-row=""
        data-pass-through=""
      >
        <CardSelectButton
          aria-label={`Edit ${props.name}`}
          aria-current={props.selected ? "true" : undefined}
          aria-describedby={`${id}-kind ${id}-balance ${id}-bank`}
          onClick={() => props.onEdit?.()}
        />
        {body()}
      </SelectableRowSurface>
    </Show>
  );
};

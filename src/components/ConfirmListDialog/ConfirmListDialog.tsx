// ============================================
// ConfirmListDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:list, shows:text, does:submit, does:dismiss, data:list, role:overlay
//
// One step that takes other things with it: what goes, in groups, and then yes or
// no. It opens on Cancel, so an Enter too many confirms nothing. A long list
// scrolls, and the buttons stay in view.
//
// `onConfirm` ANSWERS: done, or refused with a reason, which stands above the
// buttons. The frame and the wait are `SubmitDialog`'s. For a question with no
// list, use `ConfirmationModal`.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show, createUniqueId } from "solid-js";
import { SubmitDialog, SubmitReason } from "../../internal/SubmitDialog";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { DialogReasonBox, SpacedStack, TightStack } from "../Layout";
import { type Phrase, PhraseText } from "../PhraseText";
import { PrimaryEmphasisBody, TextBody } from "../Text";

const FAILED = "Something went wrong, and this may not be done. Check before you try again.";

export interface ConfirmListGroup {
  /** What the lines have in common, e.g. the scenario they leave. */
  readonly title: Phrase;
  readonly lines: readonly Phrase[];
}

export interface ConfirmListDialogProps {
  open: boolean;
  /** e.g. "2 more options go with it". */
  title: string;
  /** One or two sentences above the list. */
  note?: Phrase;
  groups: readonly ConfirmListGroup[];
  /** The main button's word, e.g. "Remove all 3". */
  action: string;
  /** The word of the button that gives up. "Cancel" when absent. */
  cancel?: string;
  /** The reader gave up. Not called while it runs. */
  onClose: () => void;
  /** Do it, close the dialog, and answer. */
  onConfirm: () => Promise<SubmitOutcome>;
}

const Group: Component<ConfirmListGroup> = (props) => {
  const titleId = `confirm-list-${createUniqueId()}`;
  return (
    <TightStack>
      <PrimaryEmphasisBody id={titleId}><PhraseText of={props.title} /></PrimaryEmphasisBody>
      <TightStack role="list" aria-labelledby={attrValue(titleId)}>
        <For each={props.lines}>{(line) => <TextBody role="listitem"><PhraseText of={line} /></TextBody>}</For>
      </TightStack>
    </TightStack>
  );
};

const OpenConfirmListDialog: Component<ConfirmListDialogProps> = (props) => {
  const reasonId = `confirm-list-${createUniqueId()}`;
  const submission = createSubmission("ConfirmListDialog", FAILED);
  return (
    <SubmitDialog
      title={props.title}
      action={props.action}
      cancel={props.cancel}
      decision
      held={undefined}
      reasonId={reasonId}
      submission={submission}
      onClose={props.onClose}
      onSubmit={() => void submission.send(() => props.onConfirm())}
      foot={
        <DialogReasonBox>
          <SubmitReason id={reasonId} held={undefined} submission={submission} />
        </DialogReasonBox>
      }
    >
      <SpacedStack>
        <Show when={props.note}>{(words) => <TextBody><PhraseText of={words()} /></TextBody>}</Show>
        <For each={props.groups}>{(group) => <Group {...group} />}</For>
      </SpacedStack>
    </SubmitDialog>
  );
};

/**
 * Ask before a step that takes other things with it.
 *
 * @example
 *   <ConfirmListDialog
 *     open={removing()}
 *     title="2 more options go with it"
 *     groups={[{ title: "Growth", lines: ["Second crew from May 2027"] }]}
 *     action="Remove all 3"
 *     onClose={() => setRemoving(false)}
 *     onConfirm={removeAll}
 *   />
 */
export const ConfirmListDialog: Component<ConfirmListDialogProps> = (props) => (
  <Show when={props.open}>
    <OpenConfirmListDialog {...props} />
  </Show>
);

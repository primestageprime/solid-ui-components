// ============================================
// PayRow/RolePeopleDialog — Composite (Depth 3)
// Tags: shows:dialog, shows:field, does:type, does:submit, does:dismiss, data:text, role:overlay
// Who is in a role: one name field for each head. A field may stay empty.
// ============================================
import { For, type Component, Show, createUniqueId, untrack } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { map } from "../../fn";
import { SubmitDialog, SubmitReason } from "../../internal/SubmitDialog";
import { type SubmitOutcome, createSubmission } from "../../internal/submission";
import { NameInput } from "../Inputs";
import { FieldMessageBox, NarrowStack } from "../Layout";
import { TextSublabel } from "../Text";

const FAILED = "Something went wrong, and the names may not be saved. Check before you try again.";

export interface RolePeopleDialogProps {
  open: boolean;
  /** The role's name. */
  role: string;
  /** One for each head, "" for a head with no name. */
  names: readonly string[];
  onClose: () => void;
  /** Use the trimmed names, close the dialog, and answer. */
  onSubmit: (names: readonly string[]) => Promise<SubmitOutcome>;
}

const OpenRolePeopleDialog: Component<RolePeopleDialogProps> = (props) => {
  const reasonId = `role-people-${createUniqueId()}`;
  const [names, setNames] = createSignal(untrack(() => props.names));
  const submission = createSubmission("RolePeopleDialog", FAILED);
  const busy = () => submission.running() || submission.done();
  const edit = (at: number, name: string): void => {
    setNames(map((was: string, i: number) => (i === at ? name : was), names()));
    submission.forget();
  };
  return (
    <SubmitDialog
      title={props.names.length === 1 ? `Person in ${props.role}` : `People in ${props.role}`}
      action="Save"
      held={undefined}
      reasonId={reasonId}
      submission={submission}
      onClose={props.onClose}
      onSubmit={() => void submission.send(() => props.onSubmit(map((name: string) => name.trim(), names())))}
    >
      <NarrowStack data-touch-room="">
        <For keyed={false} each={names()}>
          {(name, at) => (
            <NameInput
              label={names().length === 1 ? "Name" : `Person ${at + 1}`}
              autoSelect={names().length === 1}
              placeholder="No name"
              readonly={busy()}
              value={name()}
              onInput={(e) => edit(at, e.currentTarget.value)}
            />
          )}
        </For>
        <TextSublabel>A name is only a label. It does not change the forecast.</TextSublabel>
        <FieldMessageBox>
          <SubmitReason id={reasonId} held={undefined} submission={submission} />
        </FieldMessageBox>
      </NarrowStack>
    </SubmitDialog>
  );
};

/** Names the people in a role: a small dialog with one name field for each head. A field may stay empty. */
export const RolePeopleDialog: Component<RolePeopleDialogProps> = (props) => (
  <Show when={props.open}>
    <OpenRolePeopleDialog {...props} />
  </Show>
);

// SubmitDialog — the frame of a small dialog that sends something and gets an
// answer: `NameDialog` and `FormDialog`. Cancel, then the main button, at the
// right. Enter in a one-line field sends too.
//
// A SUBMIT THAT WOULD FAIL IS OFF FIRST, WITH THE REASON (owner rule, thorcasting
// 2026-10-19). So `held` is the reason itself, and the button cannot be off
// without one. The part that asks draws it with `SubmitReason`.
//
// ENTER while it is held sends nothing. A browser does nothing at all then, so
// the frame takes the key: it says the reason aloud, and `onHeldEnter` can put
// the cursor where the fault is.
//
// WHILE IT RUNS THE DIALOG STAYS. The page cannot take the request back, and a
// closed dialog could not show a refusal. So Cancel is off, and Escape, the ×
// and a click outside do nothing until the answer comes.
//
// AFTER "DONE" the button stays busy until the caller closes the dialog or the
// page loads again, so one thing is never sent twice.
import { attrValue } from "./solid-compat";
import { type Component, Show } from "solid-js";
import { createSignal } from "./solid-compat";
import type { JSX } from "@solidjs/web";
import { SmallGhostButton } from "../components/Button";
import { Button } from "../components/Button/Button";
import { DialogFootStack, EndSpacedClusterRow, TightStack } from "../components/Layout";
import { SmallModal, createModal } from "../components/Modal";
import type { Phrase } from "../components/PhraseText";
import { DangerSublabel, TextSublabel, TextUnits } from "../components/Text";
import { isSubmitEnter } from "../hooks/submitOnEnter";
import { BusyDots } from "./BusyDots";
import { DangerUnits } from "./dialogText";
import "./style/settingTouch.css";
import type { Submission } from "./submission";

const MediumModal = createModal({ size: "md" });

export interface SubmitReasonProps {
  /** Names the words for `aria-describedby`. */
  id: string;
  /** Why nothing can be sent yet. It is guidance, so it reads calm. */
  held: string | undefined;
  submission: Submission;
  /** At the size of a field's hint, for a line that stands under the fields. */
  asHint?: boolean;
}

/** Why the main button is off, or else why the last send was refused. */
export const SubmitReason: Component<SubmitReasonProps> = (props) => {
  const Calm = props.asHint ? TextUnits : TextSublabel;
  const Wrong = props.asHint ? DangerUnits : DangerSublabel;
  return (
    <Show
      when={props.held === undefined && props.submission.reason()}
      fallback={
        <Calm id={props.id} role="status">
          {props.held}
        </Calm>
      }
    >
      {(words) => (
        <Wrong id={props.id} role="alert">
          {words()}
        </Wrong>
      )}
    </Show>
  );
};

export interface SubmitDialogProps {
  title: string;
  subtitle?: Phrase;
  /** 520px, for several fields. Without it the dialog is 360px. */
  wide?: boolean;
  /** The main button's word. */
  action: string;
  /** The word of the button that gives up. "Cancel" when absent. */
  cancel?: string;
  /** A decision, not a form: it opens on that button, so an Enter too many sends
   *  nothing, and it draws no ×, which says the same as the button. */
  decision?: boolean;
  /** Why nothing can be sent yet. While it is there, the main button is off. */
  held: string | undefined;
  /** The id of the `SubmitReason`. */
  reasonId: string;
  /** Enter was pressed in a field while the send is held. */
  onHeldEnter?: () => void;
  submission: Submission;
  /** The reader gave up. Not called while it runs. */
  onClose: () => void;
  onSubmit: () => void;
  /** Words above the buttons. They stay in view when the body scrolls. */
  foot?: JSX.Element;
  children: JSX.Element;
}

export const SubmitDialog: Component<SubmitDialogProps> = (props) => {
  const busy = () => props.submission.running() || props.submission.done();
  const close = (): void => {
    if (!props.submission.running()) props.onClose();
  };
  const [aloud, setAloud] = createSignal("");
  const say = (words: string): void => {
    // A live region speaks a change only, so the same words go out first.
    setAloud("");
    setTimeout(() => setAloud(words), 50);
  };
  const takeHeldEnter = (event: KeyboardEvent): void => {
    if (busy() || !isSubmitEnter(event)) return;
    // The field settles what was typed first, as before any submit.
    event.target?.dispatchEvent(new Event("change", { bubbles: true }));
    if (props.held === undefined) return;
    event.preventDefault();
    props.onHeldEnter?.();
    say(props.held);
  };
  const Frame = props.wide ? MediumModal : SmallModal;
  return (
    <Frame
      open
      onClose={close}
      showClose={!props.decision}
      onSubmit={() => props.onSubmit()}
      title={props.title}
      subtitle={props.subtitle}
      footer={
        <DialogFootStack>
          {props.foot}
          <EndSpacedClusterRow data-touch-room="">
            <SmallGhostButton
              data-autofocus-fallback={attrValue(props.decision ? "" : undefined)}
              disabled={props.submission.running()}
              onClick={close}
            >
              {props.cancel ?? "Cancel"}
            </SmallGhostButton>
            {/* Filled when it can be pressed, and only an outline while it is held. */}
            <Button
              size="sm"
              variant={props.held === undefined ? "primary" : undefined}
              type="submit"
              disabled={busy() || props.held !== undefined}
              aria-busy={attrValue(busy() || undefined)}
              aria-describedby={attrValue(props.held === undefined ? undefined : props.reasonId)}
            >
              <BusyDots word={props.action} busy={busy()} />
            </Button>
          </EndSpacedClusterRow>
        </DialogFootStack>
      }
    >
      <TightStack onKeyDown={takeHeldEnter} data-page-margin={attrValue(props.wide ? "" : undefined)}>{props.children}</TightStack>
      <span class="sui-sr-only" aria-live="assertive">
        {/* Never an old reason. */}
        {aloud() === props.held ? aloud() : ""}
      </span>
    </Frame>
  );
};

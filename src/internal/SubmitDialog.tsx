// SubmitDialog — the frame of a small dialog that sends something and gets an
// answer: `NameDialog` and `FormDialog`. Cancel, then the main button, at the
// right. Enter in a one-line field sends too.
//
// WHILE IT RUNS THE DIALOG STAYS. The page cannot take the request back, and a
// closed dialog could not show a refusal. So Cancel is off, and Escape, the ×
// and a click outside do nothing until the answer comes.
//
// AFTER "DONE" the button stays busy until the caller closes the dialog or the
// page loads again, so one thing is never sent twice.
import type { Component, JSX } from "solid-js";
import { SmallGhostButton, SmallPrimaryButton } from "../components/Button";
import { DialogFootStack, EndSpacedClusterRow } from "../components/Layout";
import { SmallModal } from "../components/Modal";
import { BusyWord } from "./BusyWord";
import "./style/settingTouch.css";
import type { Submission } from "./submission";

export interface SubmitDialogProps {
  title: string;
  subtitle?: string;
  /** The main button's word. */
  action: string;
  /** Whether the main button works now. */
  ready: boolean;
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
  return (
    <SmallModal
      open
      onClose={close}
      onSubmit={() => props.onSubmit()}
      title={props.title}
      subtitle={props.subtitle}
      footer={
        <DialogFootStack>
          {props.foot}
          <EndSpacedClusterRow data-touch-room="">
            <SmallGhostButton disabled={props.submission.running()} onClick={close}>
              Cancel
            </SmallGhostButton>
            <SmallPrimaryButton type="submit" disabled={!props.ready} aria-busy={busy() || undefined}>
              <BusyWord word={props.action} busy={busy()} />
            </SmallPrimaryButton>
          </EndSpacedClusterRow>
        </DialogFootStack>
      }
    >
      {props.children}
    </SmallModal>
  );
};

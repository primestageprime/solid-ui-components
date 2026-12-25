// ============================================
// AskLine — Composite (Depth 2)
// Tags: shows:text, shows:button, does:click, data:scalar, role:row
// Composes Button, Layout and Text. Zero CSS.
//
// A question on the page before a small step that can be done again: what will
// happen, a button that does it and one that does not. For a step that can't be
// taken back use a confirm dialog.
// ============================================
import type { Component } from "solid-js";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { ClusterRow } from "../Layout";
import { TextSublabel } from "../Text";

export interface AskLineProps {
  /** The question and what follows from yes. */
  ask: string;
  /** The word for yes: what it does. */
  action: string;
  onAct: () => void;
  onCancel: () => void;
}

export const AskLine: Component<AskLineProps> = (props) => (
  <ClusterRow>
    <TextSublabel>{props.ask}</TextSublabel>
    <SmallPrimaryButton onClick={() => props.onAct()}>
      {props.action}
    </SmallPrimaryButton>
    <SmallGhostButton onClick={() => props.onCancel()}>Cancel</SmallGhostButton>
  </ClusterRow>
);

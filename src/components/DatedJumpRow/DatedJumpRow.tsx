// ============================================
// DatedJumpRow — Composite (Depth 2)
// Tags: shows:text, does:navigate, data:list, role:row
// Owns zero CSS files and zero inline style={}.
//
// The things that a view of one day leaves out, each as a quiet button that
// goes to the day it starts, e.g. "Starts later: Ada — starts Jan 3". A day
// that the view cannot reach has a disabled button, and its title says why.
// With no jumps the row draws nothing.
// ============================================
import { type Component, For, Show } from "solid-js";
import { SmallGhostButton } from "../Button";
import { ClusterRow } from "../Layout";
import { NoteText } from "../Text";

export interface DatedJump {
  readonly id: string;
  /** What starts and when, e.g. "Ada — starts Jan 3". */
  readonly label: string;
  /** What a press does, or why it cannot. */
  readonly hint: string;
  /** False when the day is out of reach. Then `hint` is the reason. */
  readonly reachable: boolean;
}

export interface DatedJumpRowProps {
  /** The words before the buttons, e.g. "Starts later:". */
  readonly label: string;
  readonly jumps: readonly DatedJump[];
  readonly onJump: (id: string) => void;
}

export const DatedJumpRow: Component<DatedJumpRowProps> = (props) => (
  <Show when={props.jumps.length > 0}>
    <ClusterRow data-dated-jumps="">
      <NoteText>{props.label}</NoteText>
      <For each={props.jumps}>
        {(jump) => (
          <SmallGhostButton
            disabled={!jump.reachable}
            title={jump.hint}
            onClick={() => props.onJump(jump.id)}
          >
            {jump.label}
          </SmallGhostButton>
        )}
      </For>
    </ClusterRow>
  </Show>
);

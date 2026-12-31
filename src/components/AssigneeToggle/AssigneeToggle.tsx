// ============================================
// AssigneeToggle — Atomic (Depth 1)
// Tags: shows:button, shows:chip, does:toggle, data:enum, role:control
// One person on one piece of work, as a round button with three states: off,
// asked, accepted. Pressing it goes to the next one (nextAssigneeState).
// Owns AssigneeToggle.css, no component imports.
//
// Not Toggle: that is a two-state switch. Not AssigneeChips: that shows people
// and takes no press.
//
// The state never rests on colour: off is outlined, asked is dashed with a
// "?", accepted is filled, and the accessible name says the word.
//
// NO curried variant — every prop is data or a callback.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import "./AssigneeToggle.css";

export type AssigneeState = "off" | "asked" | "accepted";

const NEXT: Readonly<Record<AssigneeState, AssigneeState>> = {
  off: "asked",
  asked: "accepted",
  accepted: "off",
};
const PRESSED = { off: false, asked: "mixed", accepted: true } as const;

/** The state one press leads to: off, asked, accepted, off. */
export const nextAssigneeState = (state: AssigneeState): AssigneeState =>
  NEXT[state];

export interface AssigneeToggleProps {
  name: string;
  state: AssigneeState;
  onChange: (next: AssigneeState) => void;
  disabled?: boolean;
}

export const AssigneeToggle: Component<AssigneeToggleProps> = (props) => (
  <button
    type="button"
    class="sui-assignee-toggle"
    data-state={attrValue(props.state)}
    aria-pressed={attrValue(PRESSED[props.state])}
    aria-label={`${props.name}, ${props.state}`}
    title={`${props.name}, ${props.state}`}
    disabled={props.disabled}
    onClick={() => props.onChange(nextAssigneeState(props.state))}
  >
    {props.name}
    <Show when={props.state === "asked"}>
      <span class="sui-assignee-toggle__asked">?</span>
    </Show>
  </button>
);

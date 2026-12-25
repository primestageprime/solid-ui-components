// ============================================
// SplitInput — Composite (Depth 2)
// Tags: shows:field, shows:button, does:select, does:edit, data:enum, role:control
// Owns zero CSS files and zero inline style={}.
//
// How a payment is split: a list of choices and, for a choice that needs one,
// a percent beside it. The page holds the choice and the percent; the field
// opens while `percent` is given.
// ============================================
import { type Component, Show } from "solid-js";
import { ClusterRow } from "../Layout";
import { SegmentedInput, type SegmentedInputOption } from "../SegmentedInput";
import { WholeNumberInput } from "../ThemedNumberInput";

export interface SplitPercent {
  readonly label: string;
  readonly value: number | undefined;
}

export interface SplitInputProps {
  readonly label: string;
  readonly choices: readonly SegmentedInputOption[];
  readonly choice: string;
  /** The percent of the open choice; null while the choice needs none. */
  readonly percent: SplitPercent | null;
  readonly onChoice: (id: string) => void;
  /** The percent as typed, from 1; undefined while the field is empty. */
  readonly onPercent: (percent: number | undefined) => void;
}

export const SplitInput: Component<SplitInputProps> = (props) => (
  <ClusterRow>
    <SegmentedInput
      label={props.label}
      options={[...props.choices]}
      value={props.choice}
      onChange={props.onChoice}
    />
    <Show when={props.percent}>
      {(percent) => (
        <WholeNumberInput
          name="split-percent"
          label={percent().label}
          min={1}
          value={() => percent().value}
          onChange={props.onPercent}
        />
      )}
    </Show>
  </ClusterRow>
);

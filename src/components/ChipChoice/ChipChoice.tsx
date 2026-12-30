// ============================================
// ChipChoice — Composite (Depth 2)
// Tags: shows:button, does:select, data:enum, role:row
// Composes Button and Layout. Zero CSS.
//
// A short set of choices as chips that wrap: every choice stays in view, and a
// picked chip takes the accent. `ChipChoice` picks one, `ChipMultiChoice` any
// number. For two to four short words use SegmentedInput. For a long list use
// Picker. For choices in groups use GroupedChipPicker.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For } from "solid-js";
import { filter } from "../../fn";
import { SmallButton } from "../Button";
import { WrapRow } from "../Layout";

export interface Chip {
  readonly id: string;
  readonly label: string;
}

interface ChipsProps {
  chips: readonly Chip[];
  isPicked: (id: string) => boolean;
  onPress: (id: string) => void;
  "aria-label"?: string;
}

const Chips: Component<ChipsProps> = (props) => (
  <WrapRow role="group" aria-label={attrValue(props["aria-label"])}>
    <For each={props.chips}>
      {(chip) => (
        <SmallButton
          tone={props.isPicked(chip.id) ? "accent" : undefined}
          aria-pressed={attrValue(props.isPicked(chip.id))}
          onClick={() => props.onPress(chip.id)}
        >
          {chip.label}
        </SmallButton>
      )}
    </For>
  </WrapRow>
);

export interface ChipChoiceProps {
  options: readonly Chip[];
  /** The picked option's id. */
  value: string;
  onChange: (id: string) => void;
  "aria-label"?: string;
}

export const ChipChoice: Component<ChipChoiceProps> = (props) => (
  <Chips
    chips={props.options}
    isPicked={(id) => props.value === id}
    onPress={(id) => props.onChange(id)}
    aria-label={attrValue(props["aria-label"])}
  />
);

export interface ChipMultiChoiceProps {
  options: readonly Chip[];
  /** The picked ids, in the order they were picked. */
  values: readonly string[];
  /** The ids after the press. A new pick goes last. */
  onChange: (ids: string[]) => void;
  "aria-label"?: string;
}

/** The picked ids after a press on `id`. */
export const toggledIds = (ids: readonly string[], id: string): string[] =>
  ids.includes(id) ? filter((x: string) => x !== id, [...ids]) : [...ids, id];

/** Chips that pick any number, in the order of the presses. */
export const ChipMultiChoice: Component<ChipMultiChoiceProps> = (props) => (
  <Chips
    chips={props.options}
    isPicked={(id) => props.values.includes(id)}
    onPress={(id) => props.onChange(toggledIds(props.values, id))}
    aria-label={attrValue(props["aria-label"])}
  />
);

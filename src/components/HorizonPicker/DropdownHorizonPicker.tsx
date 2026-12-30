// ============================================
// DropdownHorizonPicker — Composite (Depth 2)
// Tags: shows:field, shows:menu, does:select, data:enum, role:control
// Zero CSS. A curried Picker in a HugClusterRow, which keeps it as wide as its
// longest option in a block or a stretched column too.
// The form of HorizonPicker for touch widths, where four buttons are too wide.
// ============================================
import { type Component, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { HugClusterRow } from "../Layout";
import { Picker } from "../Picker";
import type { HorizonPickerDataProps } from "./HorizonPicker";
import {
  HORIZONS,
  type HorizonDays,
  type HorizonPickerOverrides,
  horizonChoices,
  horizonDays,
  horizonId,
} from "./horizons";

/** What a call site passes: `HorizonPicker`'s props without `onHoverChange`,
 *  because a touch screen has no hover. */
export type DropdownHorizonPickerDataProps<D extends number = number> = Omit<
  HorizonPickerDataProps<D>,
  "onHoverChange"
>;

/** The drop-down itself. With `start`, each option also names the dates it
 *  covers: HorizonRangePicker's small form. */
export const HorizonDropdown = <D extends number>(
  props: DropdownHorizonPickerDataProps<D> & {
    locked: HorizonPickerOverrides<D>;
    start?: Date;
  },
): JSX.Element => {
  const options = createMemo(() => horizonChoices(props.locked.options, props.start));
  const pick = (id: string) => {
    const days = horizonDays(props.locked.options, id);
    if (days !== undefined) props.onChange(days);
  };
  // Picker keeps room for its placeholder. A horizon is always picked, so an
  // empty one leaves the width to the options.
  return (
    <HugClusterRow>
      <Picker
        label={props.locked.label}
        options={options()}
        picked={horizonId(props.value)}
        onPick={pick}
        placeholder=""
      />
    </HugClusterRow>
  );
};

export function createDropdownHorizonPicker<const D extends number>(
  overrides: HorizonPickerOverrides<D>,
): Component<DropdownHorizonPickerDataProps<D>> {
  return (props) => (
    <HorizonDropdown locked={overrides} value={props.value} onChange={props.onChange} />
  );
}

/** DropdownHorizonPicker — how far ahead a page projects, as a drop-down: 3m,
 *  6m, 1y and 2y. "Horizon" is its accessible name and is not drawn. */
export const DropdownHorizonPicker: Component<DropdownHorizonPickerDataProps<HorizonDays>> =
  createDropdownHorizonPicker(HORIZONS);

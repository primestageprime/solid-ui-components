// ============================================
// HorizonPicker — Composite (Depth 2)
// Tags: shows:button, does:select, data:enum, role:control
// Zero CSS. Composes ClusterRow, TextSublabel and SmallSegmentedControl.
// Moved here from thorcasting-ui's page sub-header (Adlai, 2026-12-21).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, createMemo } from "solid-js";
import { onCleanup } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { map } from "../../fn";
import { ClusterRow } from "../Layout";
import { SmallSegmentedControl } from "../SegmentedControl";
import { TextSublabel } from "../Text";
import {
  HORIZONS,
  type HorizonDays,
  type HorizonPickerOverrides,
  horizonChoices,
  horizonDays,
  horizonId,
} from "./horizons";

/** What a call site passes: the value and callbacks only. */
export interface HorizonPickerDataProps<D extends number = number> {
  /** The selected horizon, in days. */
  value: D;
  /** Fires with the new horizon, in days, when the selection changes. */
  onChange: (days: D) => void;
  /** Fires `true` when the pointer enters the buttons, and `false` when it
   *  leaves them or the picker unmounts while hovered. Wire it to the charts'
   *  `highlightXAxis` to show which axes the horizon drives. */
  onHoverChange?: (hovered: boolean) => void;
}

/** The buttons with no label: HorizonPicker draws one before them, and
 *  HorizonRangePicker does where it has room. The label is always their
 *  accessible name. */
export const HorizonButtons = <D extends number>(
  props: HorizonPickerDataProps<D> & { locked: HorizonPickerOverrides<D> },
): JSX.Element => {
  const segments = createMemo(() =>
    map(
      (o: { id: string; label: string }) => ({ value: o.id, label: o.label }),
      horizonChoices(props.locked.options),
    ),
  );
  let hovered = false;
  const setHovered = (next: boolean) => {
    if (next === hovered) return;
    hovered = next;
    props.onHoverChange?.(next);
  };
  const select = (value: string) => {
    const days = horizonDays(props.locked.options, value);
    if (days !== undefined) props.onChange(days);
  };
  onCleanup(() => setHovered(false));
  return (
    <SmallSegmentedControl
      aria-label={attrValue(props.locked.label)}
      options={segments()}
      value={horizonId(props.value)}
      onValueChange={select}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    />
  );
};

export function createHorizonPicker<const D extends number>(
  overrides: HorizonPickerOverrides<D>,
): Component<HorizonPickerDataProps<D>> {
  return (props) => (
    <ClusterRow>
      <TextSublabel>{overrides.label}</TextSublabel>
      <HorizonButtons
        locked={overrides}
        value={props.value}
        onChange={props.onChange}
        onHoverChange={props.onHoverChange}
      />
    </ClusterRow>
  );
}

/** HorizonPicker — how far ahead a page projects: the label "Horizon", then
 *  3m, 6m, 1y and 2y. */
export const HorizonPicker: Component<HorizonPickerDataProps<HorizonDays>> =
  createHorizonPicker(HORIZONS);

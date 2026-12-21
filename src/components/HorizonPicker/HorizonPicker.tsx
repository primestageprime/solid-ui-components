// ============================================
// HorizonPicker — Composite (Depth 2)
// Tags: shows:button, does:select, data:enum, role:control
// Zero CSS. Composes ClusterRow, TextSublabel and SmallSegmentedControl.
// Moved here from thorcasting-ui's page sub-header (Adlai, 2026-12-21).
// ============================================
import { type Component, onCleanup } from "solid-js";
import { find, map } from "../../fn";
import { ClusterRow } from "../Layout";
import { SmallSegmentedControl } from "../SegmentedControl";
import { TextSublabel } from "../Text";

/** One horizon: its length in days and its button text. */
export interface HorizonOption<D extends number = number> {
  readonly days: D;
  readonly label: string;
}

/** What a variant locks: the words and the lengths on offer. */
export interface HorizonPickerOverrides<D extends number = number> {
  /** The caption before the buttons. It also names the radio group. */
  readonly label: string;
  /** The horizons, shortest first. */
  readonly options: readonly HorizonOption<D>[];
}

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

export function createHorizonPicker<const D extends number>(
  overrides: HorizonPickerOverrides<D>,
): Component<HorizonPickerDataProps<D>> {
  const segments = map(
    (o: HorizonOption<D>) => ({ value: String(o.days), label: o.label }),
    [...overrides.options],
  );
  return (props) => {
    let hovered = false;
    const setHovered = (next: boolean) => {
      if (next === hovered) return;
      hovered = next;
      props.onHoverChange?.(next);
    };
    const select = (value: string) => {
      const option = find((o: HorizonOption<D>) => String(o.days) === value, [
        ...overrides.options,
      ]);
      if (option) props.onChange(option.days);
    };
    onCleanup(() => setHovered(false));
    return (
      <ClusterRow>
        <TextSublabel>{overrides.label}</TextSublabel>
        <SmallSegmentedControl
          aria-label={overrides.label}
          options={segments}
          value={String(props.value)}
          onValueChange={select}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        />
      </ClusterRow>
    );
  };
}

/** The lengths `HorizonPicker` offers, in days. */
export type HorizonDays = 91 | 182 | 365 | 730;

/** HorizonPicker — how far ahead a page projects: the label "Horizon", then
 *  3m, 6m, 1y and 2y. */
export const HorizonPicker: Component<HorizonPickerDataProps<HorizonDays>> =
  createHorizonPicker<HorizonDays>({
    label: "Horizon",
    options: [
      { days: 91, label: "3m" },
      { days: 182, label: "6m" },
      { days: 365, label: "1y" },
      { days: 730, label: "2y" },
    ],
  });

// ============================================
// HorizonRangePicker — Composite (Depth 3)
// Tags: shows:button, shows:menu, shows:date, does:select, data:enum, data:range, role:control
// Zero CSS. Composes HugClusterRow, HorizonPicker, DropdownHorizonPicker,
// ReservedWidth, ShortDateRange and NowrapBody.
// One control for the horizon and the dates it covers. The short dates change
// width with the horizon, so the control keeps room for the widest of its own:
// a pick moves nothing in the row. HugClusterRow keeps that room in a tight row
// too, where a neighbour that can shrink gives way.
// ============================================
import { type Component, type JSX, Show } from "solid-js";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { HugClusterRow } from "../Layout";
import { ReservedWidth } from "../ReservedWidth";
import { ShortDateRange } from "../ShortDateRange";
import { NowrapBody } from "../Text";
import { createDropdownHorizonPicker } from "./DropdownHorizonPicker";
import { type HorizonPickerDataProps, createHorizonPicker } from "./HorizonPicker";
import {
  HORIZONS,
  type HorizonDays,
  type HorizonOption,
  type HorizonPickerOverrides,
  horizonLastDay,
} from "./horizons";

/** A screen under 600px wide has no room for the label and every button. */
export const HORIZON_DROPDOWN_QUERY = "(max-width: 599.98px)";

/** What a call site passes: `HorizonPicker`'s props and the first day. The last
 *  day is `start` plus the horizon, so there is no `end` prop. */
export interface HorizonRangePickerDataProps<D extends number = number>
  extends HorizonPickerDataProps<D> {
  /** The first day: a Date at UTC midnight, as `dailyCells` gives it. */
  start: Date;
  /** Fires `true` when the pointer enters the buttons, and `false` when it
   *  leaves them or they go away while hovered. The buttons only: the
   *  drop-down of a small screen never fires it. */
  onHoverChange?: (hovered: boolean) => void;
}

export function createHorizonRangePicker<const D extends number>(
  overrides: HorizonPickerOverrides<D>,
): Component<HorizonRangePickerDataProps<D>> {
  const Buttons = createHorizonPicker(overrides);
  const Dropdown = createDropdownHorizonPicker(overrides);
  return (props) => {
    const small = useMediaQuery(HORIZON_DROPDOWN_QUERY);
    const range = (days: () => number): JSX.Element => (
      <ShortDateRange start={props.start} end={horizonLastDay(props.start, days())} />
    );
    // Every option's dates share the cell of the shown ones, invisible.
    const inRoomFor = (
      [option, ...rest]: readonly HorizonOption<D>[],
      shown: JSX.Element,
    ): JSX.Element =>
      option ? (
        <ReservedWidth widest={range(() => option.days)}>{inRoomFor(rest, shown)}</ReservedWidth>
      ) : (
        shown
      );
    return (
      <HugClusterRow>
        <Show
          when={small()}
          fallback={
            <Buttons
              value={props.value}
              onChange={props.onChange}
              onHoverChange={props.onHoverChange}
            />
          }
        >
          <Dropdown value={props.value} onChange={props.onChange} />
        </Show>
        {/* ReservedWidth's line takes the font around it. In the row's larger
            font the dates sit half a pixel low, so it gets the dates' own. */}
        <NowrapBody>{inRoomFor(overrides.options, range(() => props.value))}</NowrapBody>
      </HugClusterRow>
    );
  };
}

/** HorizonRangePicker — how far ahead a page projects, and the dates that
 *  covers: 3m, 6m, 1y and 2y, then "Jan–Dec 2027". On a small screen the
 *  buttons become a drop-down. */
export const HorizonRangePicker: Component<HorizonRangePickerDataProps<HorizonDays>> =
  createHorizonRangePicker(HORIZONS);

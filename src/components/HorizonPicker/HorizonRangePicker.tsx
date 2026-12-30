// ============================================
// HorizonRangePicker — Composite (Depth 3)
// Tags: shows:button, shows:menu, shows:date, does:select, data:enum, data:range, role:control
// Zero CSS. Composes HugClusterRow, TextSublabel, HorizonButtons,
// HorizonDropdown, ReservedWidth, IsoDateRange and NowrapBody.
// One control for the horizon and the dates it covers, in four forms. The
// screen's width picks the form (Adlai, 2026-12-22):
//
//   wide         768px and up   Horizon [3m|6m|1y|2y] 2027-01-01 – 2027-12-31
//   medium       600 to 767px   [3m|6m|1y|2y] 2027-01-01 – 2027-12-31
//   small        380 to 599px   [1y · 2027-01-01 – 2027-12-31 v]
//   extra small  under 380px    [1y v]
//
// A pick moves nothing in the row. The dates change width with their
// digits, so a form with buttons keeps room for the widest of its own, and Picker
// does the same for its options. HugClusterRow keeps that room in a tight row,
// where a neighbour that can shrink gives way.
// ============================================
import { type Accessor, type Component, Match, Show, Switch, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { findLast, map } from "../../fn";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { HugClusterRow } from "../Layout";
import { ReservedWidth } from "../ReservedWidth";
import { IsoDateRange } from "../ShortDateRange";
import { NowrapBody, TextSublabel } from "../Text";
import { HorizonDropdown } from "./DropdownHorizonPicker";
import { HorizonButtons, type HorizonPickerDataProps } from "./HorizonPicker";
import {
  HORIZONS,
  type HorizonDays,
  type HorizonOption,
  type HorizonPickerOverrides,
  horizonLastDay,
} from "./horizons";

/** Each form and the least screen width it needs, widest first. A form ends
 *  where the one before it starts, so no width has two forms or none. */
export const HORIZON_RANGE_FORMS = [
  { form: "wide", from: 768 },
  { form: "medium", from: 600 },
  { form: "small", from: 380 },
  { form: "extraSmall", from: 0 },
] as const;
type Form = (typeof HORIZON_RANGE_FORMS)[number]["form"];

/** The form for this screen. With no media queries (on a server) it is wide. */
const useForm = (): Accessor<Form> => {
  const [widest, ...narrower] = HORIZON_RANGE_FORMS;
  const reached = map(
    ({ form }, i) => ({
      form,
      // Screens can be a fraction of a pixel wide: 599.5px is under 600px.
      here: useMediaQuery(`(max-width: ${HORIZON_RANGE_FORMS[i].from - 0.02}px)`),
    }),
    narrower,
  );
  return createMemo(() => findLast((f) => f.here(), reached)?.form ?? widest.form);
};

/** What a call site passes: `HorizonPicker`'s props and the first day. The last
 *  day is `start` plus the horizon, so there is no `end` prop. */
export interface HorizonRangePickerDataProps<D extends number = number>
  extends HorizonPickerDataProps<D> {
  /** The first day: a Date at UTC midnight, as `dailyCells` gives it. */
  start: Date;
  /** Fires `true` when the pointer enters the buttons, and `false` when it
   *  leaves them or they go away while hovered. The buttons only: the
   *  drop-downs of the small forms never fire it. */
  onHoverChange?: (hovered: boolean) => void;
}

export function createHorizonRangePicker<const D extends number>(
  overrides: HorizonPickerOverrides<D>,
): Component<HorizonRangePickerDataProps<D>> {
  return (props) => {
    const form = useForm();
    const range = (days: () => number): JSX.Element => (
      <IsoDateRange start={props.start} end={horizonLastDay(props.start, days())} />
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
    // One Match for each control, so a change between its two forms keeps the
    // control, its focus and its hover.
    return (
      <Switch>
        <Match when={form() === "wide" || form() === "medium"}>
          <HugClusterRow>
            <Show when={form() === "wide"}>
              <TextSublabel>{overrides.label}</TextSublabel>
            </Show>
            <HorizonButtons
              locked={overrides}
              value={props.value}
              onChange={props.onChange}
              onHoverChange={props.onHoverChange}
            />
            {/* ReservedWidth's line takes the font around it. In the row's larger
                font the dates sit half a pixel low, so it gets the dates' own. */}
            <NowrapBody>{inRoomFor(overrides.options, range(() => props.value))}</NowrapBody>
          </HugClusterRow>
        </Match>
        <Match when={form() === "small" || form() === "extraSmall"}>
          <HorizonDropdown
            locked={overrides}
            value={props.value}
            onChange={props.onChange}
            start={form() === "small" ? props.start : undefined}
          />
        </Match>
      </Switch>
    );
  };
}

/** HorizonRangePicker — how far ahead a page projects, and the dates that
 *  covers: 3m, 6m, 1y and 2y, then "2027-01-01 – 2027-12-31". A narrower
 *  screen drops the word "Horizon", then folds it all into one drop-down, then drops the
 *  dates. */
export const HorizonRangePicker: Component<HorizonRangePickerDataProps<HorizonDays>> =
  createHorizonRangePicker(HORIZONS);

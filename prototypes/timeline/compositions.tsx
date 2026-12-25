// Composed options: sections SUI has no single component for, built here from
// SUI's public parts as though they were one finished component, on the
// prototype's sample store. Each names the parts it uses; a part SUI lacks is
// marked where it would sit.
import { type Component, createMemo, createRoot } from "solid-js";
import { createHeld } from "../page-kit/held";
import {
  TopBarActions,
  DateTimeRange,
  HorizonPicker,
  DropdownHorizonPicker,
  ShortDateRange,
  HorizonRangePicker,
  TextLabel,
} from "../../src/index";
import { horizon, page, setHorizon } from "./sample";
import type { TimelinePage } from "./page";
import { Detail, linkedRuleOf } from "timeline-page/detail";
import { Items } from "timeline-page/items";
import { type Mode, loadGreyTheme } from "../page-kit/greyTheme";

const noop = () => undefined;

/** brand: the product name as text; no logo yet (Adlai 16:44 PT). */
export const BrandComposed: Component = () => <TextLabel>thorcasting</TextLabel>;

const NOTES = [
  { id: "n1", title: "Import finished", detail: "312 transactions from QuickBooks", when: "2 min ago" },
  { id: "n2", title: "Scenario saved", detail: "Hire two engineers", when: "1 h ago", read: true },
];

/** actions: SUI's TopBarActions (PR #385, Adlai OK 16:15 PT): bell, light/dark
 *  switch, settings, user menu. Data and callbacks only; the page owns the mode. */
const [mode, setMode] = createHeld<Mode>("mode", "dark");
export const ActionsSui: Component = () => (
  <TopBarActions
    notifications={{ items: NOTES, badgeCount: 1 }}
    mode={mode()}
    onModeChange={(m) => {
      setMode(() => m);
      loadGreyTheme(m);
    }}
    onOpenSettings={noop}
    user={{ name: "Sam Rivera", email: "sam@example.com" }}
    onSignIn={noop}
    onSignOut={noop}
  />
);

/** horizon: SUI's HorizonPicker (moved from thorcasting-ui's HorizonControl,
 *  SUI PR #387). Label and lengths are curried in; only value and callback here. */
export const HorizonComposed: Component = () => <HorizonPicker value={horizon()} onChange={setHorizon} />;

/** horizon on the phone: SUI's DropdownHorizonPicker (Adlai OK, staging ac78add). */
export const HorizonDropdown: Component = () => <DropdownHorizonPicker value={horizon()} onChange={setHorizon} />;

/** range: the dates the horizon covers, from the forecast's first day. */
const RANGE_START = new Date("2027-01-01T00:00:00Z");
const DAY_MS = 86_400_000;
const rangeEnd = (): Date => new Date(RANGE_START.getTime() + (horizon() - 1) * DAY_MS);
/** time range: SUI's DateTimeRange in date mode, the horizon's span. */
/** time range on the phone: SUI's ShortDateRange (Adlai OK, staging 441891f). */
export const RangeShort: Component = () => <ShortDateRange start={RANGE_START} end={rangeEnd()} />;

export const RangeIso: Component = () => (
  <DateTimeRange start={RANGE_START.toISOString()} end={rangeEnd().toISOString()} mode="date" />
);

/** The page's sample model as props whose fields read the store live, so a
 *  part of the app's page drawn with them follows every change. */
export const props: TimelinePage = {
  get reads() { return page().reads; },
  get sends() { return page().sends; },
};
const chosen = createRoot(() => createMemo(() => { const s = page().reads.selected; return s && s.kind === "ready" ? s.value : null; }));

/** The rule and the day's facts: one SUI LinkedRule pair, built the way the
 *  app's page builds it, shared by the detail and day sections. */
export const linked = createRoot(() => linkedRuleOf(props, chosen));

/** items, item detail: the app's own page parts on the sample model. */
export const ItemsComposed: Component = () => <Items {...props} chosenId={chosen()?.id ?? null} />;
export const DetailComposed: Component = () => <Detail {...props} linked={linked} />;

/** E (wide): SUI's HorizonRangePicker, the horizon and its dates in one
 *  control (Adlai OK, staging d748e12); replaces the old E + J pair. */
export const HorizonRange: Component = () => <HorizonRangePicker start={RANGE_START} value={horizon()} onChange={setHorizon} />;

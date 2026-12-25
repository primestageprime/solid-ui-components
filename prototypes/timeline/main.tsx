// Timeline prototype, level 0: the blueprint box model. Raw boxes tile the
// window; each states its sizing (width on top, height on the left), shows
// a scrollbar only if it scrolls, and lists what it will hold.
import type { RegionArrangement } from "../../src/index";
import { Show } from "solid-js";
import { createHeld } from "../page-kit/held";
import { render } from "solid-js/web";
import { NavTabs } from "../../src/index";
import "../../src/styles/global.css";
import { ForecastingHeader } from "../forecasting/header";
import { BpGroup, type BoxSpec, type Feature, BpViewport, shrinkWrap, BpBox, BpRegionGrid, BpSplit, COMPOSED, type Tracks, fill, fixed, grow, startPage } from "../page-kit/blueprint";
import type { Search } from "../page-kit/searched";
import { OPTIONS } from "./demos";
import { BpLayouts } from "../page-kit/sizes";
import { HorizonRange, HorizonDropdown, RangeShort, DetailComposed, ItemsComposed } from "./compositions";
import { loadGreyTheme } from "../page-kit/greyTheme";
import { syncAddress } from "./timelineStore";
import { STATES, type StateName, page, setState, stateName } from "./sample";
import { TimelinePage } from "timeline-page/timelinePage";

// The live options in the modal render on M3 from a grey seed.
loadGreyTheme();
// SUI's search for each section's need (needs.json), rerun on every build.
const search = Object.values(import.meta.glob<Search>("./search.json", { eager: true, import: "default" }))[0];
startPage({
  page: "timeline",
  search,
  // Parts Adlai settled: each starts in its box.
  picks: { "app header": "AppTopBar", "scenario picker": "Picker", items: COMPOSED, "item detail": COMPOSED, chart: "CashflowChartCard", "day context": "DTable", horizon: "HorizonRangePicker", "horizon (phone)": "DropdownHorizonPicker", "time range (phone)": "ShortDateRange", actions: "TopBarActions" },
  // Old picks that became a SUI component.
  moved: {
    actions: { [COMPOSED]: "TopBarActions" },
    chart: { FillCashflowScrubChart: "CashflowChartCard" },
    "horizon (phone)": { "Picker (pending: horizon dropdown)": "DropdownHorizonPicker" },
    horizon: { HorizonPicker: "HorizonRangePicker" },
  },
});


type Spec = Omit<BoxSpec, "size">;

// G, H, I: shared by the wide grid and the phone's tabbed bottom panel.
const ITEMS: Spec = {
  id: "G", name: "items",
  composed: { demo: ItemsComposed, sizing: { w: "grows", h: "grows" } },
  overflow: "scrolls",
  features: [
    { kind: "Header", text: "fired/total count for the focused day, Show all toggle, filter box (shown when the list overflows)." },
    { kind: "Grouped list", text: "items by bucket (Revenue, Payroll, Overhead…), ~5–60 items, no pagination." },
    { kind: "Card", text: "item name, scenario dots it belongs to, fired-today mark; click selects it." },
  ],
  parts: [
    { part: "GroupedBucketQueue", role: "the grouped, collapsible, selectable list with per-group counts (closest cousin on its own)." },
    { part: "CountChip", role: "the fired/total count in the header." },
    { part: "Toggle", role: "Show all." },
    { part: "QuickFilter", role: "the filter box over the list." },
    { part: "ScenarioGlyph", role: "the scenario dots on each card." },
  ],
};
const DETAIL: Spec = {
  id: "H", name: "item detail",
  composed: { demo: DetailComposed, sizing: { w: "grows", h: "grows" } },
  overflow: "scrolls",
  features: [
    { kind: "Rule", text: "when it fires, in plain words; each clause lights its fact in day context on hover." },
    { kind: "Effect", text: "amount and party, e.g. “−$18,500 → Staff”; which scenarios include it." },
    { kind: "Table", text: "fire dates. Columns: date, amount. ~12–60 rows a year, no pagination or filter; click a row to jump." },
  ],
  parts: [
    { part: "EmphasisBody + DRow highlight", role: "the rule sentence; a hovered clause lights the day facts it reads, and back (pending SUI: a linked-hover part)." },
    { part: "DTable", role: "effect and party, scenario membership." },
    { part: "ScenarioBadge", role: "names the scenarios that include the item." },
    { part: "SelectableTable", role: "the fire dates; the focused one selected, a row click jumps." },
  ],
  missing: "a two-way hover link between a rule clause and a fact in another panel",
};
const DAY: Spec = {
  id: "I", name: "day context",
  overflow: "scrolls",
  features: [
    { kind: "Key/value list", text: "~8 facts: date, day of month and week, week parity, money in and out, balance, band range." },
  ],
  options: OPTIONS.dayContext,
};

/** M: the app header, SUI's AppTopBar filled once for Forecasting
 *  (prototypes/forecasting/header.tsx). Its holes keep this page's letters. */
const TopBar = () => (
  <BpGroup id="M" name="app header" part="AppTopBar">
    <ForecastingHeader page="#timeline" ids={{ brand: "A", company: "K", nav: "B", actions: "C" }} />
  </BpGroup>
);

/** G, H, I at 1:2:1 in one row from the medium arrangement up, as the app splits them: the
 *  item detail is twice as wide as the list and the day (Adlai 2026-12-23). */
const APP: Tracks = {
  cols: "minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)", rows: "minmax(0, 1fr)", areas: '"side main aside"',
  sizes: { side: { w: grow(1), h: fill }, main: { w: grow(2), h: fill }, aside: { w: grow(1), h: fill } },
};
/** Tablet (Adlai 2026-12-24, card: "Day facts under the detail"): at the
 *  narrow arrangement the list keeps a full-height column and the day's facts
 *  go under the item detail, so the list and the facts get wider. */
const STACKED: Tracks = {
  cols: "minmax(0, 1fr) minmax(0, 2fr)", rows: "minmax(0, 1.618fr) minmax(0, 1fr)", areas: '"side main" "side aside"',
  sizes: { side: { w: grow(1), h: fill }, main: { w: grow(2), h: grow(1.618) }, aside: { w: grow(2), h: grow(1) } },
};
const APP_TRACKS: Record<RegionArrangement, Tracks> = { wide: APP, medium: APP, narrow: STACKED };

const WidePage = () => (
  <div class="bp-page">
    <TopBar />
    <BpSplit axis="row" size={fixed(48)} label="SubHeader" corner="top" place="sub-header">
      <BpBox axis="row" id="D" place={{ y: "center" }} inset={{ x: 3 }} name="scenario picker" size={shrinkWrap} cross={fixed(48)} features={[{ kind: "Dropdown", text: "2–10 scenarios, colour dot each; picks the one scenario shown" }]}
        options={OPTIONS.scenarioPicker} />
      <BpBox axis="row" id="E" place={{ x: "end", y: "center" }} inset={{ x: 3 }} name="horizon" size={grow()} cross={fixed(48)}
        features={[{ kind: "Horizon and dates", text: "label Horizon, 3m / 6m / 1y / 2y, then the dates they cover; sets the chart's projection length. Was E + J." }]}
        options={[{ part: "HorizonRangePicker", best: true, why: "Best pick, the only one: SUI's horizon with its dates in one control (Adlai OK). Gives up parts one at a time as the window narrows; a pick never moves anything.", demo: HorizonRange, sizing: { w: "hugs", h: "hugs" } }]} />
    </BpSplit>
    <BpSplit axis="column" size={grow()} label="FillColumn" corner="top">
      <BpBox
        axis="column"
        id="F" name="chart"
        size={grow(1)}
        features={[
          { kind: "Line chart", text: "x: days, ~365 (the chart horizon); y: cash balance in $. One line: the picked scenario." },
          { kind: "Scrub window", text: "a draggable band over the days the filmstrip shows; dragging moves the focused day." },
          { kind: "Markers", text: "dashed rules on each day the chosen item fires; the focused one circled; click to jump." },
          { kind: "Day filmstrip", text: "one cell per visible day (~15–40): date, net-flow bar, amount; focused day highlighted." },
        ]}
        options={OPTIONS.chart}
      />
      <BpRegionGrid
        size={grow(1.618)}
        tracks={APP_TRACKS}
        side={(s) => <BpBox axis="row" {...ITEMS} size={s().w} cross={s().h} />}
        main={(s) => <BpBox axis="row" {...DETAIL} size={s().w} cross={s().h} />}
        aside={(s) => <BpBox axis="row" {...DAY} size={s().w} cross={s().h} />}
      />
    </BpSplit>
  </div>
);

// The phone (Adlai 2026-12-21 18:35 PT): same sections and letters, nothing
// scrolls. Row 1 is the shared top bar at phone width; D, E (a dropdown) and J
// share row 2; F over L (tabs) over the open one of G, H, I.
type PanelId = "items" | "detail" | "day";
const PANELS: readonly { id: PanelId; label: string; spec: Spec }[] = [
  { id: "items", label: "Items", spec: ITEMS },
  { id: "detail", label: "Detail", spec: DETAIL },
  { id: "day", label: "Day", spec: DAY },
];
const [panel, holdPanel] = createHeld<PanelId>("panel", "items");
const setPanel = (id: PanelId) => holdPanel(() => id);
const PanelTabs = () => (
  <NavTabs to="panels" label="Panel" items={PANELS.map((p) => ({ id: p.id, label: p.label }))} current={panel()} onOpen={(id) => setPanel(id as PanelId)} />
);

/** On the phone nothing scrolls: each list says what it does with rows that don't fit. */
const PHONE_FIT: Readonly<Record<PanelId, Feature>> = {
  items: { kind: "No scroll", text: "groups stay folded; the open one shows the rows that fit, then a \"+N more\" row." },
  detail: { kind: "No scroll", text: "the fire dates table pages: as many rows as fit, with a \"1–8 of 26\" pager." },
  day: { kind: "No scroll", text: "~7 facts, they fit." },
};
const phoneSpec = (id: PanelId): Spec => {
  const spec = PANELS.find((p) => p.id === id)!.spec;
  return { ...spec, overflow: "fits", features: [PHONE_FIT[id], ...(spec.features ?? [])] };
};

export const PhonePage = () => (
  <div class="bp-page">
    <TopBar />
    <BpSplit axis="row" size={fixed(48)} label="SubHeader · phone" corner="top" place="sub-header">
      <BpBox axis="row" id="D" place={{ y: "center" }} inset={{ x: 1 }} name="scenario picker" size={shrinkWrap} cross={fixed(48)} features={[{ kind: "Dropdown", text: "2–10 scenarios, colour dot each" }]}
        options={OPTIONS.scenarioPicker} />
      <BpBox axis="row" id="E" place={{ y: "center" }} inset={{ x: 1 }} name="horizon (phone)" size={shrinkWrap} cross={fixed(48)}
        features={[{ kind: "Dropdown (phone)", text: "3m / 6m / 1y / 2y" }]}
        options={[{ part: "DropdownHorizonPicker", why: "Best pick, the only one: SUI's horizon dropdown (Adlai OK). Lengths curried in; value + onChange only; never changes width.", demo: HorizonDropdown, sizing: { w: "hugs", h: "hugs" } }]} />
      <BpBox axis="row" id="J" place={{ x: "center", y: "center" }} name="time range (phone)" size={grow()} cross={fixed(48)}
        features={[{ kind: "Text", text: "the dates the horizon covers, short, in the room left beside D and E" }]}
        options={[{ part: "ShortDateRange", why: "Best pick: SUI's short date range (Adlai OK), one line, 89–144px; reads the full dates to a screen reader.", demo: RangeShort, sizing: { w: "hugs", h: "hugs" } }, ...OPTIONS.timeRange]} />
    </BpSplit>
    <BpSplit axis="column" size={grow()} label="FillColumn" corner="top">
      <BpBox axis="column" id="F" name="chart" size={grow(1)}
        features={[{ kind: "Chart card", text: "cash balance over the horizon, scrub window, markers and day strip; same as wide" }]}
        options={OPTIONS.chart} />
      <BpBox axis="column" id="L" name="panel tabs" size={fixed(40)}
        features={[{ kind: "Tabs", text: "Items | Detail | Day; switch the panel below. Tapping an item opens Detail." }]}
        options={[{ part: "NavTabs", why: "Best pick: SUI's NavTabs in panels mode; the theme sets its look.", demo: PanelTabs, sizing: { w: "grows", h: "hugs" } }]} />
      <Show when={panel()} keyed>
        {(id) => <BpBox axis="column" {...phoneSpec(id)} size={grow(1.618)} />}
      </Show>
    </BpSplit>
  </div>
);

/** The sizes this page is defined for. The phone layout (PhonePage) is paused
 *  (Adlai, 2026-12-22): kept here, unlisted, so a phone shows the notice. */
const Page = () => (
  <BpViewport states={{ names: STATES, now: stateName, pick: (n) => setState(n as StateName) }}>
    <BpLayouts layouts={{ tablet: WidePage, desktop: WidePage }} />
  </BpViewport>
);

/** `?view=app`: the app's whole page file (thorcasting-ui timelinePage.tsx)
 *  under the header, on the same sample states, to compare with the settled
 *  composition above before the app's staging (workflow step 8). */
const AppPage = () => (
  <BpViewport states={{ names: STATES, now: stateName, pick: (n) => setState(n as StateName) }}>
    <div class="bp-page">
      <ForecastingHeader page="#timeline" />
      <div style={{ flex: "1 1 auto", "min-height": "0", display: "flex", "flex-direction": "column", background: "var(--sui-surface)", color: "var(--sui-on-surface)", "font-family": "var(--sui-font-family, system-ui, sans-serif)" }}>
        <TimelinePage {...page()} />
      </div>
    </div>
  </BpViewport>
);
const appView = new URLSearchParams(location.search).get("view") === "app";

render(() => { syncAddress(); return appView ? <AppPage /> : <Page />; }, document.getElementById("root")!);

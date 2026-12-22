// Timeline prototype, level 0: the blueprint box model. Raw boxes tile the
// window; each states its sizing (width on top, height on the left), shows
// a scrollbar only if it scrolls, and lists what it will hold.
import { render } from "solid-js/web";
import { shrinkWrap, BpMarksToggle, BpBox, BpRegionGrid, BpSplit, fixed, grow } from "./blueprint";
import { OPTIONS } from "./demos";
import { ActionsSui, HorizonComposed, BrandComposed, DetailComposed, ItemsComposed } from "./compositions";
import { loadGreyTheme } from "./greyTheme";

// The live options in the modal render on M3 from a grey seed.
loadGreyTheme();

const Page = () => (
  <div class="bp-page">
    <BpSplit axis="row" size={fixed(56)} label="AppTopBar" corner="top">
      <BpBox axis="row" id="A" place={{ y: "center" }} inset={{ x: 3 }} name="brand" size={shrinkWrap} cross={fixed(56)} features={[{ kind: "Text", text: "the product name, \"thorcasting\"; no logo yet" }]}
        parts={[{ part: "TextLabel", role: "the product name." }]}
        composed={{ demo: BrandComposed, sizing: { w: "hugs", h: "hugs" } }} />
      <BpBox axis="row" id="K" place={{ y: "center" }} inset={{ x: 3 }} name="company switcher" size={shrinkWrap} cross={fixed(56)}
        features={[{ kind: "Picker", text: "the companies you belong to; the open one shown, long names ellipsize" }]}
        options={OPTIONS.companySwitcher} />
      <BpBox axis="row" id="B" place={{ y: "center" }} name="page nav" size={grow()} cross={fixed(56)} features={[{ kind: "Tabs", text: "the app's pages (~8); extras fold into a ⋯ menu" }]}
        options={OPTIONS.pageNav} />
      <BpBox axis="row" id="C" place={{ y: "center" }} name="actions" size={shrinkWrap} cross={fixed(56)} features={[{ kind: "Icon buttons", text: "bell, light/dark switch, settings, account menu" }]}
        options={[{ part: "TopBarActions", why: "Best pick, the only one: SUI's top bar actions (PR #385, Adlai OK 16:15 PT). Bell, light/dark switch, settings gear, user menu; data and callbacks only; shrink-wraps its buttons.", demo: ActionsSui, sizing: { w: "hugs", h: "hugs" } }]} />
    </BpSplit>
    <BpSplit axis="row" size={fixed(48)} label="SubHeader" corner="top">
      <BpBox axis="row" id="D" place={{ y: "center" }} inset={{ x: 3 }} name="scenario picker" size={shrinkWrap} cross={fixed(48)} features={[{ kind: "Dropdown", text: "2–10 scenarios, colour dot each; picks the one scenario shown" }]}
        options={OPTIONS.scenarioPicker} />
      <BpBox axis="row" id="E" place={{ x: "end", y: "center" }} inset={{ x: 3 }} name="horizon" size={grow()} cross={fixed(48)}
        features={[{ kind: "Segmented", text: "label Horizon, then 3m / 6m / 1y / 2y; sets the chart's projection length" }]}
        options={[{ part: "HorizonPicker", why: "Best pick, the only one: SUI's horizon picker (PR #387, moved from thorcasting-ui). Label and lengths curried in; value + onChange only.", demo: HorizonComposed, sizing: { w: "hugs", h: "hugs" } }]} />
      <BpBox axis="row" id="J" place={{ x: "center", y: "center" }} inset={{ x: 3 }} name="time range" size={shrinkWrap} cross={fixed(48)}
        features={[{ kind: "Text", text: "the dates the horizon covers; follows J" }]}
        options={OPTIONS.timeRange} />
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
        side={{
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
        }}
        main={{
          id: "H", name: "item detail",
          composed: { demo: DetailComposed, sizing: { w: "grows", h: "grows" } },
          overflow: "scrolls",
          features: [
            { kind: "Rule", text: "when it fires, in plain words; each clause lights its fact in day context on hover." },
            { kind: "Effect", text: "amount and party, e.g. “−$18,500 → Staff”; which scenarios include it." },
            { kind: "Table", text: "fire dates. Columns: date, amount. ~12–60 rows a year, no pagination or filter; click a row to jump." },
          ],
          parts: [
            { part: "HighlightBody + Tooltip", role: "the rule sentence with hoverable clauses." },
            { part: "DTable", role: "effect and party, scenario membership." },
            { part: "ScenarioBadge", role: "names the scenarios that include the item." },
            { part: "SelectableTable", role: "the fire dates; the focused one selected, a row click jumps." },
          ],
          missing: "a two-way hover link between a rule clause and a fact in another panel",
        }}
        aside={{
          id: "I", name: "day context",
          overflow: "scrolls",
          features: [
            { kind: "Key/value list", text: "~8 facts: date, day of month and week, week parity, money in and out, balance, band range." },
          ],
          options: OPTIONS.dayContext,
        }}
      />
    </BpSplit>
    <BpMarksToggle />
  </div>
);

render(() => <Page />, document.getElementById("root")!);

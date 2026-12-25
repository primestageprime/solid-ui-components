// STARTER: replace these sections with your page's. The example is the
// Scenarios page at step 2 (2026-12-21), the blueprint box model. Raw boxes tile the
// window; each states its sizing (width on top, height on the left) and lists
// what it will hold. Nothing on this page scrolls. I and K hold the open
// builder tab's content: Payroll first, the other tabs later (Adlai 17:05 PT).
import { render } from "solid-js/web";
import { BpBox, BpViewport, startPage, BpRegionGrid, BpSplit, fixed, grow, shrinkWrap } from "../page-kit/blueprint";
import { BpLayouts } from "../page-kit/sizes";
import type { Search } from "../page-kit/searched";
import { loadGreyTheme } from "../page-kit/greyTheme";
import "../../src/styles/global.css";

loadGreyTheme();
// SUI's search for each section's need (needs.json), rerun on every build.
const search = Object.values(import.meta.glob<Search>("./search.json", { eager: true, import: "default" }))[0];
startPage({ page: "template", search, picks: {} });

const Page = () => (
  <div class="bp-page">
    <BpSplit axis="row" size={fixed(56)}>
      <BpBox axis="row" id="A" name="brand" size={shrinkWrap} cross={fixed(56)}
        features={[{ kind: "Text", text: "the product name, \"thorcasting\"" }]} />
      <BpBox axis="row" id="B" name="company switcher" size={shrinkWrap} cross={fixed(56)}
        features={[{ kind: "Picker", text: "the companies you belong to; the open one shown" }]} />
      <BpBox axis="row" id="C" name="page nav" size={grow()} cross={fixed(56)}
        features={[{ kind: "Tabs", text: "the app's pages (~8); extras fold into a menu" }]} />
      <BpBox axis="row" id="D" name="actions" size={shrinkWrap} cross={fixed(56)}
        features={[{ kind: "Icon buttons", text: "bell, light/dark switch, settings, account menu" }]} />
    </BpSplit>
    <BpSplit axis="row" size={fixed(48)}>
      <BpBox axis="row" id="E" name="scenario picker" size={shrinkWrap} cross={fixed(48)}
        features={[{ kind: "Dropdown", text: "2–10 scenarios, a colour dot each; New scenario at the end of the menu" }]} />
      <BpBox axis="row" id="F" name="scenario actions" size={grow()} cross={fixed(48)}
        features={[{ kind: "Buttons", text: "unsaved badge, Reset, Save; then Promote, Open in Timeline" }]} />
      <BpBox axis="row" id="G" name="horizon" size={shrinkWrap} cross={fixed(48)}
        features={[{ kind: "Segmented", text: "3m / 6m / 1y / 2y; sets J, K and L" }]} />
    </BpSplit>
    <BpRegionGrid
      size={grow()}
      side={(s) => (
        <BpSplit axis="column">
          <BpBox axis="column" id="H" name="builder tabs" size={fixed(48)} cross={s().w}
            features={[{ kind: "Tabs", text: "Compare, then the builders the company uses (2–6), one line; extras fold into +N. Swaps I and K. Payroll only for now." }]} />
          <BpBox axis="column" id="I" name="changes (payroll)" size={grow()} cross={s().w}
            features={[
              { kind: "Toolbar", text: "the dates pay changes, one picked; add one, reset this tab." },
              { kind: "Rows", text: "one per role (3–20), two lines: name, amount, heads − / +, then the pay slider under them." },
              { kind: "Groups", text: "a row with its mean pay; opens to its roles, one group open at a time." },
              { kind: "Never scrolls", text: "rows tighten first; what still doesn't fit pages with ‹ ›." },
            ]} />
        </BpSplit>
      )}
      main={(s) => (
        <BpSplit axis="column">
          <BpBox axis="column" id="J" name="cash flow" size={grow()} cross={s().w}
            features={[
              { kind: "Line chart", text: "x: days, ~365 (the horizon); y: cash balance in $. The scenario with its likely range, the baseline, the cash floor." },
              { kind: "Hover", text: "the pointed-at day is marked on J and K together." },
              { kind: "Head", text: "title, the day's balance and difference from baseline, key, y-axis, full screen, minimize." },
            ]} />
          <BpBox axis="column" id="K" name="pay levels (payroll)" size={grow()} cross={s().w}
            features={[
              { kind: "Level chart", text: "x: the same days as J; y: pay a year in $. One line per role (3–20), thicker with more heads, coloured by role." },
              { kind: "Change pins", text: "a numbered pin on each change date; click the chart to add one, drag to move it." },
              { kind: "Head", text: "title, the day's total, key, y-axis, full screen, minimize." },
            ]} />
        </BpSplit>
      )}
      aside={(s) => (
        <BpBox axis="row" id="L" name="gain/loss slope" size={s().w} cross={s().h}
          features={[
            { kind: "Tile", text: "runway goal: met, or the day it's missed; click edits the months." },
            { kind: "Dial", text: "average $ a month, scenario against baseline, around breakeven." },
            { kind: "Tile", text: "runway: solvent, or the day cash runs out." },
          ]} />
      )}
    />
  </div>
);

// The width bar and Blueprint switch wrap the page. List a size class only
// once every section is defined for it; other sizes show a notice
// (sizes.tsx). Timeline lists tablet and desktop.
render(
  () => (
    <BpViewport>
      <BpLayouts layouts={{ desktop: Page }} />
    </BpViewport>
  ),
  document.getElementById("root")!,
);

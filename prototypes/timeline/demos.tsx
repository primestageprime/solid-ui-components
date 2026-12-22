// Live SUI renders of each section's options (best pick and close cousins),
// on the prototype's sample data, for the blueprint modal. Each demo uses
// SUI public exports only and reads the one prototype store.
import { RangeIso } from "./compositions";
import { type Component, createSignal } from "solid-js";
import type { Option } from "../page-kit/blueprint";
import {
  DD,
  DH,
  DHeader,
  DRow,
  DT,
  DTableWithHeader,
  NavTabs,
  Picker,
} from "../../src/index";
import { DayRegion, ScenarioPicker, TimelineChart } from "./regions";

/** A page-nav sample: the app's pages, one of them current. */
const PAGES = ["Briefing", "Scenarios", "Timeline", "Fit", "Import", "Accounts", "People", "Reports"] as const;

/** The open page, kept in the address (#Timeline) as an app's router would. */
const hashPage = () => decodeURIComponent(location.hash.slice(1)) || "Timeline";
const [page, setPage] = createSignal(hashPage());
window.addEventListener("hashchange", () => setPage(hashPage()));

/** SUI's NavTabs going to pages: links that fold what doesn't fit into a menu. */
const pageNav: Component = () => (
  <NavTabs to="pages" label="Pages" items={PAGES.map((label) => ({ href: `#${label}`, label }))} current={`#${page()}`} />
);

/** Sample companies for the company switcher (K). */
const COMPANIES = [
  { id: "c1", label: "Acme Robotics" },
  { id: "c2", label: "Northwind Coffee Roasters International" },
  { id: "c3", label: "Blue Fern Studio" },
] as const;
type CompanyId = (typeof COMPANIES)[number]["id"];
const [company, setCompany] = createSignal<CompanyId>("c1");
/** SUI's Picker; in the app header it is as wide as the picked name. */
const CompanyPicker: Component = () => (
  <Picker label="Company" options={COMPANIES} picked={company()} onPick={setCompany} />
);

const dayWithHeader: Component = () => (
  <DTableWithHeader
    header={
      <DHeader>
        <DH>Fact</DH>
        <DH>Value</DH>
      </DHeader>
    }
  >
    <DRow>
      <DT>Date</DT>
      <DD>Mar 15, 2027</DD>
    </DRow>
    <DRow>
      <DT>Weekday</DT>
      <DD>Monday</DD>
    </DRow>
    <DRow>
      <DT>Net</DT>
      <DD>−$18,500</DD>
    </DRow>
  </DTableWithHeader>
);

export const OPTIONS = {
  timeRange: [
    { part: "DateTimeRange", sizing: { w: "hugs", h: "hugs" }, why: "SUI's DateTimeRange: the horizon's dates (2027-01-01 — 2027-12-31); follows J. Its mode is an option passed at the slot (date).", demo: RangeIso },
  ],
  pageNav: [
    { part: "NavTabs", sizing: { w: "grows", h: "hugs" }, why: "Best pick, the only one: SUI's one tab strip, going to pages; folds what doesn't fit into a menu; the theme sets its look.", demo: pageNav },
  ],
  scenarioPicker: [
    { part: "Picker", sizing: { w: "hugs", h: "hugs" }, why: "Best pick, the only one: SUI's one pick-one drop-down; a colour dot per scenario; holds the width of the longest name.", demo: ScenarioPicker },
  ],
  companySwitcher: [
    { part: "Picker", sizing: { w: "hugs", h: "hugs" }, why: "Best pick, the only one: SUI's Picker; in the app header it is as wide as the picked name.", demo: CompanyPicker },
  ],
  chart: [
    { part: "CashflowChartCard", sizing: { w: "grows", h: "grows" }, why: "Best pick, the only one: the cash flow card with its own title, y-axis split button, lock dialog and full screen; balance line, scrub window, rule markers and day filmstrip. Drag it, click a marker.", demo: TimelineChart },
  ],
  dayContext: [
    { part: "DTable", sizing: { w: "grows", h: "hugs" }, why: "Best pick: the key/value DataList, one row a fact.", demo: DayRegion },
    { part: "DTableWithHeader", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: adds a header row this list doesn't need.", demo: dayWithHeader },
  ],
} as const satisfies Record<string, readonly Option[]>;


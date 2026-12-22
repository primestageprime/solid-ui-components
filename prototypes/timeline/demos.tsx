// Live SUI renders of each section's options (best pick and close cousins),
// on the prototype's sample data, for the blueprint modal. Each demo uses
// SUI public exports only and reads the one prototype store.
import { RangeIso } from "./compositions";
import { type Component, createSignal } from "solid-js";
import type { Option } from "./blueprint";
import {
  BoxedTabs,
  CompactDropdown,
  EllipsizedSubtleDropdown,
  DD,
  DH,
  DHeader,
  DRow,
  DT,
  DTableWithHeader,
  FoldingSegmentedControl,
  OverflowNav,
  PillTabs,
  TitleDropdown,
  UnderlineTabs,
} from "../../src/index";
import { SCENARIOS, type ScenarioId } from "./model";
import { DayRegion, ScenarioPicker, TimelineChart } from "./regions";
import { act, timeline } from "./timelineStore";

/** A page-nav sample: the app's pages, one of them current. */
const PAGES = ["Briefing", "Scenarios", "Timeline", "Fit", "Import", "Accounts", "People", "Reports"] as const;

const usePage = () => createSignal<string>("Timeline");

const pageNav: Component = () => {
  const [page, setPage] = usePage();
  return <OverflowNav items={PAGES.map((label) => ({ id: label, label, active: page() === label, onClick: () => setPage(label) }))} />;
};

/** The Tabs variants, curried by SUI, on the same pages. */
const pageTabs = (Variant: typeof UnderlineTabs): Component => () => {
  const [page, setPage] = usePage();
  return <Variant tabs={PAGES.map((label) => ({ id: label, label }))} activeTab={page()} onTabChange={setPage} />;
};

const pageSegments: Component = () => {
  const [page, setPage] = usePage();
  return <FoldingSegmentedControl aria-label="Pages" options={PAGES.map((label) => ({ value: label, label }))} value={page()} onValueChange={setPage} />;
};

const scenarioItems = () => SCENARIOS.map((s) => ({ id: s.id, label: s.label, color: s.color }));
const scenarioDropdown = (Variant: typeof CompactDropdown): Component => () => (
  <Variant items={scenarioItems()} value={timeline().scenario} onChange={(id) => act.pickScenario(id as ScenarioId)} />
);

/** Sample companies for the company switcher (K). */
const COMPANIES = [
  { id: "c1", label: "Acme Robotics" },
  { id: "c2", label: "Northwind Coffee Roasters International" },
  { id: "c3", label: "Blue Fern Studio" },
] as const;
const [company, setCompany] = createSignal<string>("c1");
const companyDropdown = (Variant: typeof CompactDropdown): Component => () => (
  <Variant items={[...COMPANIES]} value={company()} onChange={setCompany} />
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
    { part: "OverflowNav", sizing: { w: "grows", h: "hugs" }, why: "Best pick: page links that fold what doesn't fit into a ⋯ menu; AppTopBar slots it as nav.", demo: pageNav },
    { part: "UnderlineTabs", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: a tablist (switches panels), not page links; also folds extras into ⋮.", demo: pageTabs(UnderlineTabs) },
    { part: "PillTabs", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: the same tablist in pills; folds extras into ⋮.", demo: pageTabs(PillTabs) },
    { part: "BoxedTabs", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: the same tablist, boxed; folds extras into ⋮.", demo: pageTabs(BoxedTabs) },
    { part: "FoldingSegmentedControl", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: folds into a menu, but reads as a value switch, not page navigation.", demo: pageSegments },
  ],
  scenarioPicker: [
    { part: "EllipsizedSubtleDropdown", sizing: { w: "hugs", h: "hugs" }, why: "Best pick: the app's switcher; colour dot per item, long names ellipsize.", demo: ScenarioPicker },
    { part: "CompactDropdown", sizing: { w: "hugs", h: "hugs" }, why: "Close cousin: always framed and small; no ellipsis for long names.", demo: scenarioDropdown(CompactDropdown) },
    { part: "TitleDropdown", sizing: { w: "hugs", h: "hugs" }, why: "Close cousin: title-size; for when the scenario name is the page title.", demo: scenarioDropdown(TitleDropdown) },
  ],
  companySwitcher: [
    { part: "EllipsizedSubtleDropdown", sizing: { w: "hugs", h: "hugs" }, why: "Best pick: the app's company switcher today; long names ellipsize.", demo: companyDropdown(EllipsizedSubtleDropdown) },
    { part: "CompactDropdown", sizing: { w: "hugs", h: "hugs" }, why: "Close cousin: always framed and small; no ellipsis for long names.", demo: companyDropdown(CompactDropdown) },
  ],
  chart: [
    { part: "CashflowChartCard", sizing: { w: "grows", h: "grows" }, why: "Best pick, the only one: the cash flow card with its own title, y-axis split button, lock dialog and full screen; balance line, scrub window, rule markers and day filmstrip. Drag it, click a marker.", demo: TimelineChart },
  ],
  dayContext: [
    { part: "DTable", sizing: { w: "grows", h: "hugs" }, why: "Best pick: the key/value DataList, one row a fact.", demo: DayRegion },
    { part: "DTableWithHeader", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: adds a header row this list doesn't need.", demo: dayWithHeader },
  ],
} as const satisfies Record<string, readonly Option[]>;


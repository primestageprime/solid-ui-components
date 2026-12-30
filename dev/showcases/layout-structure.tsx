// Page structure, in boxes (Adlai, 2026-12-21): the six structural parts
// composed as a page would compose them, with labelled boxes in place of
// content. Drag the frame's bottom-right corner (or pick a width) to watch
// RegionGrid switch arrangement by its own width.
import { attrValue } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { GaugePanel } from "../../src/components/GaugeTilesPanel";
import { AppTopBar, PageShell, ScrollingPageShell } from "../../src/components/PageShell";
import {
  type RegionArrangement,
  PanelRegionGrid,
  RegionGrid,
} from "../../src/components/RegionGrid";
import { SidePanel } from "../../src/components/TabTray";
import { TimeChartStack } from "../../src/components/TimeChartStack";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { SmallOutlinedButton } from "../../src/components/Button";
import { ProportionalItem, ProportionalStack } from "../../src/components/Layout";
import {
  ActionSlot,
  CardGrid,
  CenteredColumn,
  FillColumn,
  HalfFillColumn,
  NarrowStack,
  PageBodyBox,
  PageFillChartBox,
  ScrollFillColumn,
  TwoUpGrid,
} from "../../src/components/Layout/variants";
import { SegmentedControl } from "../../src/components/SegmentedControl";

/** A labelled placeholder box that fills its slot. Dev only. */
const Box: Component<{
  label: string;
  note?: string;
  tall?: boolean;
  gap?: boolean;
}> = (p) => (
  <div
    class="layout-box"
    data-tall={attrValue(p.tall ? "" : undefined)}
    data-gap={attrValue(p.gap ? "" : undefined)}
  >
    <strong>{p.label}</strong>
    {p.note ? <span>{p.note}</span> : null}
  </div>
);
const Inline: Component<{ label: string }> = (p) => (
  <span class="layout-chip">{p.label}</span>
);

const TABS = [
  { id: "tab-1", label: "Tab 1", color: "var(--sui-series-1)" },
  { id: "tab-2", label: "Tab 2", color: "var(--sui-series-2)" },
  { id: "tab-3", label: "Tab 3", color: "var(--sui-series-3)" },
];
const STEPS = [
  { id: "tab-1", label: "Step 1", color: "var(--sui-series-1)" },
  { id: "tab-2", label: "Step 2", color: "var(--sui-series-2)" },
  { id: "tab-3", label: "Step 3", color: "var(--sui-series-3)" },
];
const WIDTHS = [1700, 1200, 800] as const;

/** The app's pages, each a composition of the structure parts. */
const PAGES = [
  { value: "scenarios", label: "Scenarios" },
  { value: "briefing", label: "Briefing" },
  { value: "timeline", label: "Timeline" },
  { value: "stacked", label: "Chart over body" },
  { value: "filling", label: "Filling chart" },
  { value: "compare", label: "Compare" },
  { value: "configure", label: "Configure" },
  { value: "import", label: "Import" },
  { value: "report", label: "Report" },
  { value: "workshop", label: "Workshop" },
  { value: "login", label: "Login / Onboard" },
];

/** What each composition is made of, and its gaps, shown over the frame. */
const RECIPES: Record<string, string> = {
  scenarios:
    "PageShell › RegionGrid › side (SidePanel) / main (TimeChartStack, 2 charts) / aside (GaugePanel).",
  briefing:
    "PageShell › ScrollFillColumn › text and chart sections. A document that scrolls inside the shell. Gap: none.",
  timeline:
    "PageShell › ProportionalStack › TimeChartStack (weight 1, 1 chart) over PanelRegionGrid (weight 1.618: list / detail / facts). Gap: none.",
  stacked:
    "ScrollingPageShell › ActionSlot (a chart with a stated height) over PageBodyBox (360px or more). A frame too short for both scrolls under the bars.",
  filling:
    "ScrollingPageShell › PageFillChartBox (320px or more). A frame too short for it scrolls under the bars.",
  compare: "PageShell › TimeChartStack (1 chart, fills the body). Gap: none.",
  configure:
    "PageShell › RegionGrid with no aside › side (item list and editor) / main (TimeChartStack, 1 chart). This moves the list beside the chart, like Scenarios. Today the app puts it under the chart.",
  import:
    "PageShell › FillColumn › HalfFillColumn (TimeChartStack, 1 chart) over HalfFillColumn (SidePanel: step tabs, Back / Next / Save in its summary). Gap: the same chart-over-body split as Timeline, and a collapsible chart.",
  report:
    "PageShell › ScrollFillColumn › title, CardGrid (5 metric cards), chart, TwoUpGrid (2 tables), footnote. Gap: a print layout (no top bar or controls on paper).",
  workshop:
    "PageShell › RegionGrid with no aside › side (item list) / main (stage). Gap: none.",
  login:
    "No shell › CenteredColumn › NarrowStack › title, text, form or choice cards. Gap: a page part that centres one narrow column in the whole window.",
};

const topBar = () => (
  <AppTopBar
    title={<Inline label="title" />}
    switcher={<Inline label="switcher" />}
    nav={<Inline label="nav (OverflowNav)" />}
    actions={<Inline label="actions" />}
  />
);
const controls = (start: string, end: string) => ({
  start: <Inline label={start} />,
  end: <Inline label={end} />,
});
const oneChart = (label: string) => (
  <TimeChartStack
    charts={[
      {
        id: "c0",
        title: "Chart",
        body: () => <Box label={label} note="time chart" />,
      },
    ]}
  />
);

export const LayoutStructureShowcase: Component = () => {
  const [pageId, setPageId] = createSignal("scenarios");
  const [tab, setTab] = createSignal("tab-1");
  const [step, setStep] = createSignal("tab-1");
  const [arrangement, setArrangement] = createSignal<RegionArrangement>("wide");
  const [width, setWidth] = createSignal<string>("full");
  const [charts, setCharts] = createSignal(2);
  const [aside, setAside] = createSignal(true);

  const shell = (
    ctl: ReturnType<typeof controls> | undefined,
    body: JSX.Element,
  ) => (
    <PageShell fixed={false} topBar={topBar()} controls={ctl}>
      {body}
    </PageShell>
  );

  const pages: Record<string, () => JSX.Element> = {
    scenarios: () =>
      shell(
        controls("controls.start", "controls.end"),
        <RegionGrid
          onArrangement={setArrangement}
          side={
            <SidePanel tabs={TABS} value={tab()} onChange={setTab}>
              <Box label="side" note={`SidePanel › ${tab()} panel`} />
            </SidePanel>
          }
          main={
            <TimeChartStack
              charts={Array.from({ length: charts() }, (_, i) => ({
                id: `c${i}`,
                title: `Chart ${i + 1}`,
                body: () => (
                  <Box
                    label={`main › chart ${i + 1}`}
                    note="shares the stack's plot lock"
                  />
                ),
              }))}
            />
          }
          aside={
            aside() ? (
              <GaugePanel
                title="aside"
                top={<Box label="top tile" />}
                gauge={<Box label="gauge" />}
                bottom={<Box label="bottom tile" />}
              />
            ) : undefined
          }
        />,
      ),
    briefing: () =>
      shell(
        controls("subject", "actions"),
        <ScrollFillColumn>
          <Box label="text section" tall />
          <Box label="chart section" note="time chart" tall />
          <Box label="text section" tall />
          <Box label="chart section" note="time chart" tall />
        </ScrollFillColumn>,
      ),
    timeline: () =>
      shell(
        controls("subject picker", "actions"),
        <ProportionalStack direction="column">
          <ProportionalItem weight={1}>
            {oneChart("chart with scrub")}
          </ProportionalItem>
          <ProportionalItem weight={1.618}>
            <PanelRegionGrid
              onArrangement={setArrangement}
              side={<Box label="list" note="searchable" />}
              main={<Box label="detail" note="2 shares wide" />}
              aside={<Box label="facts" />}
            />
          </ProportionalItem>
        </ProportionalStack>,
      ),
    stacked: () => (
      <ScrollingPageShell
        fixed={false}
        topBar={topBar()}
        controls={controls("subject", "actions")}
        alerts={<Box label="alerts" />}
      >
        <ActionSlot>
          <Box label="chart" note="stated height" tall />
        </ActionSlot>
        <PageBodyBox>
          <Box label="body" note="360px or more" tall />
        </PageBodyBox>
      </ScrollingPageShell>
    ),
    filling: () => (
      <ScrollingPageShell fixed={false} topBar={topBar()} controls={controls("pair", "actions")}>
        <PageFillChartBox>
          <Box label="chart" note="320px or more" tall />
        </PageFillChartBox>
      </ScrollingPageShell>
    ),
    compare: () =>
      shell(
        controls("pair picker (A, B)", "actions"),
        oneChart("main › chart"),
      ),
    configure: () =>
      shell(
        controls("subject", "actions"),
        <RegionGrid
          onArrangement={setArrangement}
          side={<Box label="side" note="item list and editor" />}
          main={oneChart("main › chart")}
        />,
      ),
    import: () =>
      shell(
        controls("source picker", "actions"),
        <FillColumn>
          <HalfFillColumn>
            {oneChart("chart (collapsible: gap)")}
          </HalfFillColumn>
          <HalfFillColumn>
            <SidePanel
              tabs={STEPS}
              value={step()}
              onChange={setStep}
              summary={<Inline label="Back · Next · Save" />}
            >
              <Box
                label="step body"
                note="table, list or cards; scrolls inside"
              />
            </SidePanel>
          </HalfFillColumn>
        </FillColumn>,
      ),
    report: () =>
      shell(
        controls("back", "print"),
        <ScrollFillColumn>
          <Box label="title and sublabel" />
          <CardGrid>
            {[1, 2, 3, 4, 5].map((n) => (
              <Box label={`metric card ${n}`} />
            ))}
          </CardGrid>
          <Box label="chart" note="time chart" tall />
          <TwoUpGrid>
            <Box label="table" tall />
            <Box label="table" tall />
          </TwoUpGrid>
          <Box label="footnote" />
        </ScrollFillColumn>,
      ),
    workshop: () =>
      shell(
        undefined,
        <RegionGrid
          onArrangement={setArrangement}
          side={<Box label="side" note="item list" />}
          main={<Box label="main" note="stage: title over the selected item" />}
        />,
      ),
    login: () => (
      <CenteredColumn>
        <NarrowStack>
          <Box label="title" />
          <Box label="text" />
          <Box label="form or choice cards" tall />
          <Box label="no shell part centres this in the window" gap />
        </NarrowStack>
      </CenteredColumn>
    ),
  };

  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>Page structure</SectionTitle>
        <div class="layout-head">
          <SegmentedControl
            options={PAGES}
            value={pageId()}
            onValueChange={setPageId}
          />
          <MutedBody>{RECIPES[pageId()]}</MutedBody>
        </div>
        <MutedBody>
          Dashed boxes are slots. Red boxes are gaps. Drag the frame's corner or
          pick a width. RegionGrid reads its own width: medium from 900px, wide
          from 1400px. Now: {arrangement()}.
        </MutedBody>
        <div class="layout-toolbar">
          {WIDTHS.map((w) => (
            <SmallOutlinedButton
              onClick={() => setWidth(String(w))}
            >{`${w}px`}</SmallOutlinedButton>
          ))}
          <SmallOutlinedButton onClick={() => setWidth("full")}>
            Full
          </SmallOutlinedButton>
          <SmallOutlinedButton
            onClick={() => setCharts((n) => (n % 3) + 1)}
          >{`Charts: ${charts()}`}</SmallOutlinedButton>
          <SmallOutlinedButton onClick={() => setAside((a) => !a)}>
            {aside() ? "Aside: on" : "Aside: off"}
          </SmallOutlinedButton>
        </div>
        <div class="layout-frame" data-width={attrValue(width())}>
          {pages[pageId()]()}
        </div>
        <MutedBody>
          Picks (yours to change): a. the switch reads the grid's own width; b.
          desktop and tablet now, phone later; c. BuilderBoard and
          ThreePanelLayout retire once their pages move; d. TimeChartStack takes
          any number of charts.
        </MutedBody>
      </div>
    </div>
  );
};

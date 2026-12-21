// Page structure, in boxes (Adlai, 2026-12-21): the six structural parts
// composed as a page would compose them, with labelled boxes in place of
// content. Drag the frame's bottom-right corner (or pick a width) to watch
// RegionGrid switch arrangement by its own width.
import { type Component, type JSX, createSignal } from "solid-js";
import { GaugePanel } from "../../src/components/GaugeTilesPanel";
import { AppTopBar, PageShell } from "../../src/components/PageShell";
import {
  type RegionArrangement,
  RegionGrid,
} from "../../src/components/RegionGrid";
import { SidePanel } from "../../src/components/TabTray";
import { TimeChartStack } from "../../src/components/TimeChartStack";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { SmallOutlinedButton } from "../../src/components/Button";

/** A labelled placeholder box that fills its slot. Dev only. */
const Box: Component<{ label: string; note?: string }> = (p) => (
  <div class="layout-box">
    <strong>{p.label}</strong>
    {p.note ? <span>{p.note}</span> : null}
  </div>
);
const Inline: Component<{ label: string }> = (p) => (
  <span class="layout-chip">{p.label}</span>
);

const TABS = [
  { id: "payroll", label: "Payroll", color: "var(--sui-series-1)" },
  { id: "contracts", label: "Contracts", color: "var(--sui-series-2)" },
  { id: "hourly", label: "Hourly", color: "var(--sui-series-3)" },
];
const WIDTHS = [1700, 1200, 800] as const;

export const LayoutStructureShowcase: Component = () => {
  const [tab, setTab] = createSignal("payroll");
  const [arrangement, setArrangement] = createSignal<RegionArrangement>("wide");
  const [width, setWidth] = createSignal<string>("full");
  const [charts, setCharts] = createSignal(2);
  const [aside, setAside] = createSignal(true);
  const page = (): JSX.Element => (
    <PageShell
      fixed={false}
      topBar={
        <AppTopBar
          title={<Inline label="title" />}
          switcher={<Inline label="switcher" />}
          nav={<Inline label="nav (OverflowNav)" />}
          actions={<Inline label="actions" />}
        />
      }
      controls={{
        start: <Inline label="controls.start" />,
        end: <Inline label="controls.end" />,
      }}
    >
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
      />
    </PageShell>
  );
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>Page structure</SectionTitle>
        <MutedBody>
          PageShell › AppTopBar + controls › RegionGrid › side (SidePanel) /
          main (TimeChartStack) / aside (GaugePanel). Drag the frame's corner or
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
        <div class="layout-frame" data-width={width()}>
          {page()}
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

// ChartFrame — Peter's chart visual language: title top left, the y-axis
// title bottom-to-top on the left, fullscreen + the Y-axis strategy split
// button top right, and an opt-in collapse chevron at the end. The frame owns no axis state; this page owns the mode
// and prints what each press asked for.
import { type Component, createMemo, createSignal } from "solid-js";
import {
  type CashflowCell,
  FixedAxisFramedCashflowScrubChart,
  FramedCashflowScrubChart,
  StillCashflowScrubChart,
} from "../../src/components/CashflowScrubChart";
import { map } from "../../src/fn";
import { GhostButton } from "../../src/components/Button";
import { Chart, LineSeries, XAxis, YAxis } from "../../src/components/Chart";
import {
  ChartFrame,
  CompactChartFrame,
  ContentChartFrame,
  FillChartFrame,
  createRangeDialog,
  YAxisLockDialog,
  YAxisLockDialogNumber,
  type ChartYAxisMode,
  chartYAxisModeInfo,
} from "../../src/components/ChartFrame";
import {
  type FitDomain,
  type YAxisDomain,
  createAxisWaterMarks,
  createYAxisStrategy,
} from "../../src/hooks";
import { CardGrid, FixedHeightBox, TightClusterRow } from "../../src/components/Layout";
import { ThemedNumberInput } from "../../src/components/ThemedNumberInput";
import { MutedBody } from "../../src/components/Text";
import { shellCells } from "./chart-shell";

/** How much the page scales the balances by — "Next data" steps through
 *  them, so the strategy has a peak to hold and a fall to ignore. */
const SCALES = [1, 1.4, 0.8, 0.6];

const scaled = (factor: number): CashflowCell[] =>
  map((c: CashflowCell) => ({ ...c, balanceCents: Math.round(c.balanceCents * factor) }), shellCells);

/** The fit in DOLLARS — the unit the lock dialog's CurrencyInputs edit. The
 *  chart takes cents, so the domain is scaled once, at the chart. */
const balanceFit = (cells: readonly CashflowCell[]): FitDomain => {
  const values = map((c: CashflowCell) => Math.round(c.balanceCents / 100), [...cells]);
  return { min: Math.min(...values), max: Math.max(...values) };
};

const toCents = (dollars: number | undefined): number | undefined =>
  dollars === undefined ? undefined : dollars * 100;

/** The framed chart with its y-axis column fixed at 56px: "Next data"
 *  rescales the balances, and the axis does not move. */
const FixedAxisExample: Component = () => {
  const [scaleIndex, setScaleIndex] = createSignal(0);
  const cells = createMemo(() => scaled(SCALES[scaleIndex()]));
  return (
    <>
      <ChartFrame title="Cash balance" yTitle="Cash balance ($)">
        <FixedAxisFramedCashflowScrubChart
          cells={cells()}
          chartHeight="fill"
          scrub={false}
          showGridlines
        />
      </ChartFrame>
      <GhostButton onClick={() => setScaleIndex((scaleIndex() + 1) % SCALES.length)}>
        Next data
      </GhostButton>
    </>
  );
};

/** G1 — a ScrubChart driven by its FRAME: `FramedCashflowScrubChart` draws no
 *  controls of its own; ChartFrame's split button + `createYAxisStrategy`
 *  decide the domain, which arrives as `yMin` / `yMax`, and the lock dialog
 *  edits the Locked range. */
const StrategyExample: Component = () => {
  const [scaleIndex, setScaleIndex] = createSignal(0);
  const cells = createMemo(() => scaled(SCALES[scaleIndex()]));
  const fit = createMemo(() => balanceFit(cells()));
  const axis = createYAxisStrategy(fit, createAxisWaterMarks(fit));
  const dollars = (value: number) => `$${Math.round(value).toLocaleString()}`;
  const cell = (d: YAxisDomain | null) =>
    d === null ? "—" : `${dollars(d[0])}..${dollars(d[1])}`;
  return (
    <>
      <ChartFrame
        title="Cash balance"
        yTitle="Cash balance ($)"
        yAxisMode={axis.mode()}
        onYAxisModeChange={axis.setMode}
        onYAxisPress={axis.press}
      >
        <FramedCashflowScrubChart
          cells={cells()}
          chartHeight="fill"
          scrub={false}
          showGridlines
          yAxisMode={axis.mode()}
          yMin={toCents(axis.domain()?.[0])}
          yMax={toCents(axis.domain()?.[1])}
        />
      </ChartFrame>
      <TightClusterRow>
        <GhostButton onClick={() => setScaleIndex((scaleIndex() + 1) % SCALES.length)}>
          Next data
        </GhostButton>
        <MutedBody>{`mode ${axis.mode()} · fit ${cell([fit().min, fit().max])} · shown ${cell(axis.domain())} · lock ${cell(axis.lock())}`}</MutedBody>
      </TightClusterRow>
      <YAxisLockDialog
        open={axis.dialogOpen()}
        lock={axis.lock()}
        onLock={axis.setLock}
        onClose={axis.closeDialog}
      />
    </>
  );
};

/** G9 — a COUNT axis (hours): the same strategy, locked through
 *  `YAxisLockDialogNumber` — plain number fields, no "$". */
const CountLockExample: Component = () => {
  const fit = (): FitDomain => ({ min: 0, max: 38 });
  const axis = createYAxisStrategy(fit, createAxisWaterMarks(fit));
  const cell = (d: YAxisDomain | null) => (d === null ? "—" : `${d[0]}..${d[1]} h`);
  return (
    <>
      <ChartFrame
        title="Work mix"
        yTitle="Hours"
        yAxisMode={axis.mode()}
        onYAxisModeChange={axis.setMode}
        onYAxisPress={axis.press}
      >
        <MutedBody>{`mode ${axis.mode()} · shown ${cell(axis.domain())} · lock ${cell(axis.lock())} — pick Locked to open the dialog`}</MutedBody>
      </ChartFrame>
      <YAxisLockDialogNumber
        open={axis.dialogOpen()}
        lock={axis.lock()}
        onLock={axis.setLock}
        onClose={axis.closeDialog}
      />
    </>
  );
};

/** A chart's own control in the header: the Work Mix "Cap" — a toolbar-size
 *  (29px) field, so the header keeps the buttons' height. */
const CapExample: Component = () => {
  const [cap, setCap] = createSignal<number | undefined>(40);
  return (
    <ChartFrame
      title="Work mix"
      yTitle="Hours"
      actions={
        <TightClusterRow>
          <MutedBody>Cap</MutedBody>
          <ThemedNumberInput name="cap" size="sm" value={cap} onChange={setCap} aria-label="Cap" />
        </TightClusterRow>
      }
    >
      <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} />
    </ChartFrame>
  );
};

/** `height: "content"` — the frame is as tall as its chart. The chart's own
 *  height here is the consumer's (rows × row height in a timeline); the
 *  button changes it and the frame follows, with no empty band below. */
const ContentHeightExample: Component = () => {
  const [tall, setTall] = createSignal(false);
  const points = [
    { x: 0, y: 4 },
    { x: 1, y: 7 },
    { x: 2, y: 5 },
    { x: 3, y: 9 },
  ];
  return (
    <>
      <ContentChartFrame title="Crew load" yTitle="Crews">
        <Chart
          width={640}
          height={tall() ? 220 : 120}
          xDomain={[0, 3]}
          yDomain={[0, 10]}
        >
          <YAxis tickCount={3} />
          <XAxis tickCount={4} />
          <LineSeries data={points} x={(d) => d.x} y={(d) => d.y} />
        </Chart>
      </ContentChartFrame>
      <TightClusterRow>
        <GhostButton onClick={() => setTall(!tall())}>
          {tall() ? "Shorter chart" : "Taller chart"}
        </GhostButton>
        <MutedBody>{`chart height ${tall() ? 220 : 120}px`}</MutedBody>
      </TightClusterRow>
    </>
  );
};

/** `collapsible` — the chevron at the end of the button set. Controlled
 *  here, so the page prints what the frame asked for. */
const CollapsibleExample: Component = () => {
  const [mode, setMode] = createSignal<ChartYAxisMode>("auto");
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <>
      <ChartFrame
        title="Cash flow"
        yTitle="Balance ($)"
        yAxisMode={mode()}
        onYAxisModeChange={setMode}
        collapsible
        collapsed={collapsed()}
        onCollapsedChange={setCollapsed}
      >
        <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} />
      </ChartFrame>
      <MutedBody>{`collapsed = ${collapsed()} · full screen expands it`}</MutedBody>
    </>
  );
};

/** A FILL frame in a parent that eases between a stated height (open) and
 *  its content's (collapsed) — the shape of a page that squeezes the frame
 *  while a form is open. The chart slides like the stated-height frame's. */
const FillCollapsibleExample: Component = () => {
  const [collapsed, setCollapsed] = createSignal(false);
  return (
    <>
      <div class="chart-frame-demo-ease-box" style={collapsed() ? undefined : { height: "320px" }}>
        <FillChartFrame
          title="Cash flow"
          yTitle="Balance ($)"
          collapsible
          collapsed={collapsed()}
          onCollapsedChange={setCollapsed}
        >
          <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} />
        </FillChartFrame>
      </div>
      <MutedBody>{`collapsed = ${collapsed()} · the parent eases 320px ↔ auto`}</MutedBody>
    </>
  );
};

/** `createRangeDialog` — the same min/max editor, named for use outside a
 *  chart: here a slider's allowed range, in hours. */
const HoursRangeDialog = createRangeDialog({
  field: "number",
  labels: {
    title: "Line range",
    description: "The fewest and the most hours this could take.",
    confirm: "Save range",
    max: "Most hours",
    min: "Fewest hours",
    notANumber: "Enter a number",
    notAboveMin: "Most must be more than fewest",
  },
});

const RangeDialogExample: Component = () => {
  const [open, setOpen] = createSignal(false);
  const [range, setRange] = createSignal<readonly [number, number]>([8, 24]);
  return (
    <>
      <TightClusterRow>
        <GhostButton onClick={() => setOpen(true)}>Edit range</GhostButton>
        <MutedBody>{`range ${range()[0]}–${range()[1]} h`}</MutedBody>
      </TightClusterRow>
      <HoursRangeDialog
        open={open()}
        lock={[range()[0], range()[1]]}
        onLock={(next) => {
          setRange(next);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </>
  );
};

export const ChartFrameShowcase: Component = () => {
  const [mode, setMode] = createSignal<ChartYAxisMode>("auto");
  const [fullscreen, setFullscreen] = createSignal(false);
  const [lastPress, setLastPress] = createSignal("—");
  return (
    <div class="component-section component-section--full">
      <h2>ChartFrame — Composite (Depth 2)</h2>
      <p class="text-meta">
        Every chart's frame: a title, a y-axis title naming the units, a
        fullscreen button, and the Y-axis strategy split button — the main
        face does the current mode's job (shrink to fit, nothing in Full
        auto, edit the lock), the hamburger picks the mode. Stated in-flow height
        (320px); full screen fills the viewport without remounting the chart.
      </p>
      <div class="example-group">
        <h3>A chart in a ChartFrame</h3>
        <ChartFrame
          title="Cash balance"
          yTitle="Cash balance ($)"
          yAxisMode={mode()}
          onYAxisModeChange={setMode}
          onYAxisPress={() => setLastPress(chartYAxisModeInfo(mode()).action)}
          fullscreen={fullscreen()}
          onFullscreenChange={setFullscreen}
        >
          <StillCashflowScrubChart
            cells={shellCells}
            chartHeight="fill"
            scrub={false}
            showGridlines
          />
        </ChartFrame>
        <MutedBody>{`yAxisMode = "${mode()}" · fullscreen = ${fullscreen()} · last press: ${lastPress()}`}</MutedBody>
      </div>
      <div class="example-group">
        <h3>collapsible — the chevron hides the chart and keeps the header</h3>
        <CollapsibleExample />
      </div>
      <div class="example-group">
        <h3>A ScrubChart driven by its frame — createYAxisStrategy + YAxisLockDialog</h3>
        <MutedBody>
          Auto grows with the data and shrinks only on the face; Full auto
          follows the fit; Locked opens the lock dialog, seeded with the range
          on screen. The chart is `FramedCashflowScrubChart` (`chrome: "frame"`):
          no corner switch, range editor or chevron of its own. "Next data"
          rescales the balances.
        </MutedBody>
        <StrategyExample />
      </div>
      <div class="example-group">
        <h3>FixedAxisFramedCashflowScrubChart — the y-axis never moves</h3>
        <FixedAxisExample />
      </div>
      <div class="example-group">
        <h3>YAxisLockDialogNumber — a count axis (hours, headcount)</h3>
        <CountLockExample />
      </div>
      <div class="example-group">
        <h3>CompactChartFrame — a chart among other panels (180px)</h3>
        <CardGrid>
          <CompactChartFrame title="Cash balance" yTitle="Balance ($)">
            <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} showGridlines />
          </CompactChartFrame>
          <CompactChartFrame title="Payroll" yTitle="Salary ($)">
            <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} showGridlines />
          </CompactChartFrame>
        </CardGrid>
      </div>
      <div class="example-group">
        <h3>FillChartFrame — a chart alone on its page; takes a parent of definite height (here FixedHeightBox, 200px)</h3>
        <FixedHeightBox>
          <FillChartFrame title="Payroll" yTitle="Salary ($)">
            <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} />
          </FillChartFrame>
        </FixedHeightBox>
      </div>
      <div class="example-group">
        <h3>FillChartFrame, collapsible — its parent eases between 320px and its content</h3>
        <FillCollapsibleExample />
      </div>
      <div class="example-group">
        <h3>ContentChartFrame — the frame sizes to its chart (height: "content")</h3>
        <ContentHeightExample />
      </div>
      <div class="example-group">
        <h3>createRangeDialog — the lock dialog as a general range editor</h3>
        <RangeDialogExample />
      </div>
      <div class="example-group">
        <h3>actions — a Cap field before the frame's buttons</h3>
        <CapExample />
      </div>
      <div class="example-group">
        <h3>No y-axis to manage</h3>
        <ChartFrame title="Hours this week" yTitle="Hours">
          <StillCashflowScrubChart cells={shellCells} chartHeight="fill" scrub={false} />
        </ChartFrame>
      </div>
    </div>
  );
};

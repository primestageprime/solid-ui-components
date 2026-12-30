// ============================================
// WORKSHOP BENCH — Ghost Line Chart (diddit HUD task 9, 2026-11-30).
//
// Two credit charts, one crosshair. The 5-hour chart covers the current
// window (Wed 7 AM to 12 PM) with hourly ticks; the weekly chart covers the
// week with daily ticks and an underline tab group that switches its range.
// Pointing at either draws the crosshair on both; Monday noon skips the
// 5-hour chart. Each chart takes focus: Left and Right scrub a receipt,
// Shift steps six, leaving clears.
//
// Stub data is domain-neutral: receipts every 10 minutes, a ghost that is
// the same-weekday average of past weeks, focus blocks as shaded bands.
// ============================================
import { type Component, For, createMemo } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import {
  ClusterRow,
  GhostLineChart,
  type GhostPoint,
  MutedBody,
  SectionTitle,
  NarrowStack,
  SubsectionTitle,
  Toggle,
  UnderlineTabs,
  createSharedCrosshair,
} from "../../../src";

export const meta = { label: "Ghost Line Chart" };

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const CADENCE = 10 * MIN;

// A fixed Wednesday so the bench reads the same every day.
const MON = new Date(2026, 10, 23).getTime();
const WEEK: [number, number] = [MON, MON + 7 * DAY];
const NOW = MON + 2 * DAY + 9 * HOUR + 40 * MIN; // Wed 9:40
const W5: [number, number] = [MON + 2 * DAY + 7 * HOUR, MON + 2 * DAY + 12 * HOUR];

// Focus blocks, the same three each weekday.
const BLOCKS = [
  { s: 7 * HOUR, e: 9 * HOUR + 30 * MIN, label: "focus" },
  { s: 10 * HOUR + 30 * MIN, e: 12 * HOUR + 30 * MIN, label: "focus" },
  { s: 14 * HOUR, e: 16 * HOUR, label: "focus" },
];
const bandsFor = (domain: [number, number]) => {
  const out: { from: number; to: number; label?: string }[] = [];
  for (let d = 0; d < 5; d++)
    for (const b of BLOCKS) {
      const from = MON + d * DAY + b.s;
      const to = MON + d * DAY + b.e;
      if (to < domain[0] || from > domain[1]) continue;
      // A week of bands is too narrow for words; the legend names them.
      out.push({ from, to, label: domain[1] - domain[0] <= DAY ? b.label : undefined });
    }
  return out;
};

// Spend rate per receipt as a fraction of the week, by hour of day: focus
// hours burn, nights idle apart from a small chore trickle.
const hourOf = (t: number) => (t - MON) % DAY;
const inFocus = (t: number) => BLOCKS.some((b) => hourOf(t) >= b.s && hourOf(t) < b.e);
const weekday = (t: number) => Math.floor((t - MON) / DAY) < 5;
const ghostRate = (t: number) =>
  (weekday(t) && inFocus(t) ? 0.26 : 0.02) + (hourOf(t) < 6 * HOUR ? 0.03 : 0);
// A deterministic wobble so the actual run is not the ghost.
const wobble = (t: number) => 1 + 0.35 * Math.sin((t - MON) / (53 * MIN)) * Math.cos((t - MON) / (17 * MIN));

const accumulate = (domain: [number, number], rate: (t: number) => number, scale: number): GhostPoint[] => {
  const out: GhostPoint[] = [];
  let left = 100;
  for (let t = domain[0]; t <= domain[1]; t += CADENCE) {
    out.push({ time: t, value: Math.max(0, left) });
    left -= rate(t) * scale;
  }
  return out;
};
// Weekly: the whole week's rate sums to about 100.
const WEEK_SCALE = 100 / Array.from({ length: 7 * 144 }, (_, i) => ghostRate(MON + i * CADENCE)).reduce((a, b) => a + b, 0);
const ghostWeek = accumulate(WEEK, ghostRate, WEEK_SCALE);
const actualWeek = accumulate(WEEK, (t) => ghostRate(t) * wobble(t), WEEK_SCALE);
// 5-hour: the window's rate sums to about 85 so a usual window ends with some left.
const W5_SCALE = 85 / Array.from({ length: 30 }, (_, i) => ghostRate(W5[0] + i * CADENCE)).reduce((a, b) => a + b, 0);
const ghostH5 = accumulate(W5, ghostRate, W5_SCALE);
const actualH5 = accumulate(W5, (t) => ghostRate(t) * wobble(t), W5_SCALE);

const RANGES: Record<string, { label: string; domain: [number, number]; ticks: "hourly" | "daily" }> = {
  week: { label: "Week", domain: WEEK, ticks: "daily" },
  today: { label: "Today", domain: [MON + 2 * DAY, MON + 3 * DAY], ticks: "hourly" },
  six: { label: "6 h", domain: [NOW - 4 * HOUR, NOW + 2 * HOUR], ticks: "hourly" },
};

const Legend: Component = () => (
  <ClusterRow class="ghost-line-chart-bench__legend">
    <span><i class="sui-ghost-line-chart__key sui-ghost-line-chart__key--actual" /> Actual</span>
    <span><i class="sui-ghost-line-chart__key sui-ghost-line-chart__key--ghost" /> Ghost run</span>
    <span><i class="ghost-line-chart-bench__band-key" /> Focus blocks</span>
    <MutedBody>receipts every 10 min · ghost from last 6 weeks</MutedBody>
  </ClusterRow>
);

const GhostLineChartBench: Component = () => {
  const shared = createSharedCrosshair();
  const [range, setRange] = createSignal("week");
  const [short, setShort] = createSignal(false);
  const wk = createMemo(() => RANGES[range()]);
  const h5Note = () => {
    const a = actualH5.find((p) => p.time >= NOW)?.value ?? 0;
    const g = ghostH5.find((p) => p.time >= NOW)?.value ?? 0;
    const diff = Math.round(a - g);
    return `7 AM to 12 PM · ${diff === 0 ? "right on the usual Wednesday pace" : `${Math.abs(diff)} points ${diff > 0 ? "more" : "less"} left than a usual Wednesday`}`;
  };

  return (
    <div class="component-section component-section--full">
      <SectionTitle>Ghost Line Chart</SectionTitle>
      <MutedBody>
        One measure against its usual self. Two charts share a crosshair: point at
        one and the other follows when the time is inside its window; the weekly
        chart at Monday noon leaves the 5-hour chart blank. Tab to a chart, then
        Left and Right step a receipt (Shift steps six); leaving clears.
      </MutedBody>
      <ClusterRow>
        <UnderlineTabs
          tabs={Object.entries(RANGES).map(([id, r]) => ({ id, label: r.label }))}
          activeTab={range()}
          onTabChange={setRange}
        />
        <Toggle label="Short container (minimum height)" checked={short()} onChange={() => setShort(!short())} />
      </ClusterRow>
      <Legend />
      <NarrowStack>
        <SubsectionTitle>5-hour window <MutedBody>{h5Note()}</MutedBody></SubsectionTitle>
        <div class={`ghost-line-chart-bench__box${short() ? " ghost-line-chart-bench__box--short" : ""}`}>
          <GhostLineChart
            actual={actualH5}
            ghost={ghostH5}
            domain={W5}
            now={NOW}
            bands={bandsFor(W5)}
            ticks="hourly"
            crosshair={shared}
            labels={{ ghost: "Usual (last 6 Wednesdays)" }}
            ariaLabel="5-hour credits remaining. Use the arrow keys to move through receipts."
          />
        </div>
        <SubsectionTitle>Weekly window</SubsectionTitle>
        <div class={`ghost-line-chart-bench__box${short() ? " ghost-line-chart-bench__box--short" : ""}`}>
          <GhostLineChart
            actual={actualWeek}
            ghost={ghostWeek}
            domain={wk().domain}
            now={NOW}
            bands={bandsFor(wk().domain)}
            ticks={wk().ticks}
            crosshair={shared}
            ariaLabel="Weekly credits remaining. Use the arrow keys to move through receipts."
          />
        </div>
      </NarrowStack>
      <SubsectionTitle>Standalone, no shared crosshair</SubsectionTitle>
      <MutedBody>With no `crosshair` prop the chart owns one, so hover and the arrow keys still work.</MutedBody>
      <For each={[W5]}>
        {(d) => (
          <div class="ghost-line-chart-bench__box">
            <GhostLineChart actual={actualH5} ghost={ghostH5} domain={d} now={NOW} bands={bandsFor(d)} />
          </div>
        )}
      </For>
    </div>
  );
};

export default GhostLineChartBench;

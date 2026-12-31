// ============================================
// WORKSHOP BENCH — Segmented Tabs (diddit HUD Phase A, task 3, 2026-11-30).
//
// The HUD's panel-head switches: a chart range (Week / Today / 6 h) that
// changes only the weekly chart, and a lane picker (whose block is shown).
// Both are `aria-pressed` groups with an inset accent underline, not tablists
// and not pills. Arrow keys move the selection; Home/End jump.
// Built from the package barrel, as a consumer would.
// ============================================
import type { Component } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import {
  ClampedSegmentedTabs,
  CompactSegmentedTabs,
  MutedBody,
  SegmentedTabs,
  SpreadRow,
  SpacedStack,
} from "../../../src";
import { SectionTitle } from "../../../src/components/Text";

export const meta = { label: "Segmented Tabs" };

const RANGES = [
  { id: "week", label: "Week" },
  { id: "today", label: "Today" },
  { id: "six", label: "6 h" },
];

const RANGE_NOTE: Record<string, string> = {
  week: "Mon to Sun · 7 daily ticks · ghost from the last 6 weeks",
  today: "00:00 to 24:00 · 3-hour ticks",
  six: "4 h back, 2 h ahead · hourly ticks",
};

/** Whose block: the people and agents on the stub team. */
const LANES = [
  { id: "apollo", label: "apollo", hint: "8" },
  { id: "borealis", label: "borealis", hint: "6" },
  { id: "cirrus", label: "cirrus", hint: "3" },
];

const PROJECTS = [
  { id: "acme", label: "acme" },
  { id: "globex", label: "globex" },
  { id: "archived", label: "archived", disabled: true },
  { id: "all", label: "all" },
];

const SegmentedTabsBench: Component = () => {
  const [range, setRange] = createSignal("week");
  const [lane, setLane] = createSignal("apollo");
  const [project, setProject] = createSignal("acme");

  return (
    <div class="component-section component-section--full">
      <SectionTitle>Segmented Tabs</SectionTitle>
      <SpacedStack>
        <SpreadRow>
          <strong>Agentic resource</strong>
          <CompactSegmentedTabs
            tabs={RANGES}
            value={range()}
            onChange={setRange}
            label="Chart range"
          />
        </SpreadRow>
        <MutedBody>Weekly chart range: {RANGE_NOTE[range()]}</MutedBody>

        <SpreadRow>
          <strong>This block</strong>
          <SegmentedTabs
            tabs={LANES}
            value={lane()}
            onChange={setLane}
            label="Whose block"
          />
        </SpreadRow>
        <MutedBody>Showing {lane()}'s tasks for the current block.</MutedBody>

        <SpreadRow>
          <strong>Clamped, with a disabled tab</strong>
          <ClampedSegmentedTabs
            tabs={PROJECTS}
            value={project()}
            onChange={setProject}
            label="Project"
          />
        </SpreadRow>
        <MutedBody>
          Project filter: {project()}. ArrowRight at "all" stays put; "archived"
          is skipped.
        </MutedBody>

        <MutedBody>
          Keys: Left/Right or Up/Down move the selection and focus, Home/End
          jump. Tab lands on the pressed segment only. Selected reads as the
          accent underline, the heavier weight and aria-pressed, in both themes.
        </MutedBody>
      </SpacedStack>
    </div>
  );
};

export default SegmentedTabsBench;

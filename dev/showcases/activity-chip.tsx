// ActivityChip — a bordered pill holding a glyph and a sparkline, for an app
// header's live activity readouts (diddit #4925). Three states: active, idle
// (dimmed) and stale (muted grey). Wrapped in a Tooltip, as a header uses it.
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { ActivityChip, type ActivityChipState } from "../../src/components/ActivityChip";
import { Tooltip } from "../../src/components/Tooltip";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const ROWS: { state: ActivityChipState; glyph: string; values: number[]; words: string }[] = [
  { state: "active", glyph: "⇄", values: [0, 2, 1, 4, 3, 6, 5, 8], words: "active: 3 agents, 8 events in the last minute" },
  { state: "idle", glyph: "⇄", values: [1, 0, 0, 1, 0, 0, 0, 0], words: "idle: connected, nothing happening" },
  { state: "stale", glyph: "◆", values: [3, 2, 0, 0, 0, 0, 0, 0], words: "stale: no heartbeat for 10 minutes" },
];

export const ActivityChipShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ActivityChip</SectionTitle>
      <MutedBody>
        A bordered pill: a short glyph and a one-stroke sparkline, in one ink that the state sets. The words live in the
        caller's aria-label or a wrapping Tooltip. Hover a chip.
      </MutedBody>
      <div class="activity-chip-demo">
        <For each={ROWS}>
          {(r) => (
            <Tooltip content={r.words}>
              <ActivityChip glyph={r.glyph} values={r.values} state={r.state} aria-label={attrValue(r.words)} />
            </Tooltip>
          )}
        </For>
      </div>
    </div>
  </div>
);

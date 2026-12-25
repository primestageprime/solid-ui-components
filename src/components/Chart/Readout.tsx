// ChartReadoutLines — Structural (Depth 1). What a ChartTooltip says in several lines.
// Tags: shows:tooltip, shows:text, does:view, data:list, role:slot
import { type Component, For } from "solid-js";
import { map } from "../../fn";

/** One line under the title: "Rent: $1,200", or words alone. */
export interface ChartReadoutLine {
  readonly label: string;
  /** Formatted by the page. Leave it out for a line of words. */
  readonly value?: string;
}

/** What the pointer reads at one place of a chart. */
export interface ChartReadout {
  readonly title: string;
  readonly lines: readonly ChartReadoutLine[];
}

const lineText = (line: ChartReadoutLine): string =>
  line.value === undefined ? line.label : `${line.label}: ${line.value}`;

export const ChartReadoutLines: Component<ChartReadout> = (props) => (
  <div class="sui-chart__readout">
    <For each={[props.title, ...map(lineText, props.lines)]}>
      {(line) => <div>{line}</div>}
    </For>
  </div>
);

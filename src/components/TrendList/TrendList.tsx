// ============================================
// TrendList — Composite (Depth 3)
// Tags: shows:sparkline, shows:text, shows:money, does:view, data:multi-series, role:container
// Composes TrendSparkline, BaselineDot, Layout and Text. Zero CSS.
//
// One thing in several scenarios: a small line for each, all on ONE scale, so
// their heights compare. Each line starts at zero. A scenario without the
// thing says so in words. The page formats the figures.
//
// For a scenario's own balance and goal use ScenarioOutcomeRow.
// ============================================
import { type Component, For, Show } from "solid-js";
import { BaselineDot } from "../Badge";
import { NarrowStack, TightClusterRow, TightStack } from "../Layout";
import { TextSublabel, createText } from "../Text";
import { TrendSparkline, trendOf } from "../TrendSparkline";

const FigureText = createText({
  variant: "sublabel",
  style: { "white-space": "nowrap" },
});

export interface TrendRow {
  readonly id: string;
  /** Leave it out where the row needs no name. */
  readonly name?: string;
  /** Marks the row the others are held against. */
  readonly baseline?: boolean;
  /** Running totals, oldest first. Empty: the scenario does not have it. */
  readonly values: readonly number[];
  /** The end value, formatted, beside the line ("-$4,200.00"). */
  readonly figure?: string;
  /** The total in words, under the line. */
  readonly total?: string;
}

export interface TrendListProps {
  title: string;
  rows: readonly TrendRow[];
  /** The one scale: lowest and highest value. */
  yDomain: [number, number];
  /** What a row with no values says ("not in this scenario"). */
  absent: string;
}

const Trend: Component<{ row: TrendRow; yDomain: [number, number] }> = (
  props,
) => (
  <>
    <TightClusterRow>
      <TrendSparkline
        values={[0, ...props.row.values]}
        trend={trendOf(0, props.row.values.at(-1) ?? 0)}
        yDomain={props.yDomain}
        width={150}
        height={22}
      />
      <Show when={props.row.figure}>
        <FigureText>{props.row.figure}</FigureText>
      </Show>
    </TightClusterRow>
    <Show when={props.row.total}>
      <TextSublabel>{props.row.total}</TextSublabel>
    </Show>
  </>
);

export const TrendList: Component<TrendListProps> = (props) => (
  <NarrowStack>
    <TextSublabel>{props.title}</TextSublabel>
    <For each={props.rows}>
      {(row) => (
        <TightStack>
          <Show when={row.name}>
            <TightClusterRow>
              <Show when={row.baseline}>
                <BaselineDot title="Chart baseline" />
              </Show>
              <TextSublabel>{row.name}</TextSublabel>
            </TightClusterRow>
          </Show>
          <Show
            when={row.values.length > 0}
            fallback={<TextSublabel>{props.absent}</TextSublabel>}
          >
            <Trend row={row} yDomain={props.yDomain} />
          </Show>
        </TightStack>
      )}
    </For>
  </NarrowStack>
);

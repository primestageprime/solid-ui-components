// ============================================
// TrendFigureRow — Composite (Depth 2)
// Tags: shows:sparkline, shows:text, shows:money, does:view, data:time-series, role:row
// Composes TrendSparkline, Layout and Text. Zero CSS.
//
// One line: a name, how its figure moved, and the figure it has now. With no
// figure a quiet word stands in its place, so the row keeps its height. The
// names of rows under each other take one width, so the figures line up.
//
// For one thing in several scenarios on one scale use TrendList.
// ============================================
import { type Component, Show } from "solid-js";
import { ClusterRow } from "../Layout";
import { createText, TextSublabel, TextValue } from "../Text";
import { type SparklineTrend, TrendSparkline } from "../TrendSparkline";

const NameText = createText({ variant: "body", style: { "min-width": "8rem" } });

export interface TrendFigureRowProps {
  name: string;
  /** Oldest first. A line needs two or more. */
  values?: readonly number[];
  /** Whether the move is good or bad news. The page decides. */
  trend?: SparklineTrend;
  /** The figure now, formatted ("$1,400.00 a use"). */
  figure?: string;
  /** What the row says when it has no figure ("Idle"). */
  absent?: string;
  /** More about the figure, or why there is none, on the pointer. */
  hint?: string;
}

export const TrendFigureRow: Component<TrendFigureRowProps> = (props) => (
  <ClusterRow>
    <NameText>{props.name}</NameText>
    <Show
      when={props.figure}
      fallback={<TextSublabel title={props.hint}>{props.absent}</TextSublabel>}
    >
      <Show when={(props.values?.length ?? 0) > 1}>
        <TrendSparkline
          values={[...(props.values ?? [])]}
          trend={props.trend ?? "flat"}
          width={110}
          height={20}
        />
      </Show>
      <TextValue title={props.hint}>{props.figure}</TextValue>
    </Show>
  </ClusterRow>
);

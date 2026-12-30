// ============================================
// RangedSparkline — Composite (Depth 2)
// Tags: shows:sparkline, shows:text, does:view, does:select, data:time-series, role:section
// Composes AreaSparkline (Sparkline), SegmentedControl, TextSublabel and
// Layout variants — all Depth 1. Owns zero CSS and zero inline style.
//
// One series over time as an 80px area strip (no axes), a range switch
// beside it (30d / 90d / 1y), and a muted caption under it ("Low $x · high
// $y · one point per pull day"). The caller owns the range: it slices the
// series and formats the caption. With fewer than two values there is no
// line to draw, so the component shows `fallback` instead.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { ClusterRow, GrowBox, NarrowStack } from "../Layout";
import { SegmentedControl, type SegmentOption } from "../SegmentedControl";
import { AreaSparkline } from "../Sparkline";
import { TextSublabel } from "../Text";

export interface RangedSparklineProps {
  /** The series in the chosen range, oldest first. */
  values: number[];
  /** What the strip shows, for a screen reader ("Net worth over the last 90 days, from $x to $y"). */
  label: string;
  /** The ranges the switch offers ([{ value: "90", label: "90d" }, …]). */
  ranges: SegmentOption[];
  /** The chosen range's `value`. */
  range: string;
  /** Fires with the newly chosen range's `value`. */
  onRangeChange: (range: string) => void;
  /** The muted line under the strip. */
  caption: string;
  /** The muted line shown instead when there are fewer than two values. */
  fallback: string;
  /** How many LEADING values are derived (computed, not measured). They draw dashed and muted. Default 0. */
  derivedCount?: number;
}

export const RangedSparkline: Component<RangedSparklineProps> = (props) => (
  <Show when={props.values.length > 1} fallback={<TextSublabel>{props.fallback}</TextSublabel>}>
    <NarrowStack>
      <ClusterRow>
        <GrowBox>
          <AreaSparkline values={props.values} derivedCount={props.derivedCount} role="img" aria-label={attrValue(props.label)} />
        </GrowBox>
        <SegmentedControl
          options={props.ranges}
          value={props.range}
          onValueChange={props.onRangeChange}
          aria-label="Chart range"
        />
      </ClusterRow>
      <TextSublabel>{props.caption}</TextSublabel>
    </NarrowStack>
  </Show>
);

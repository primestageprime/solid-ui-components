// ============================================
// TargetShareBar — Atomic (Depth 1)
// Tags: shows:bar, shows:progress, shows:mark, does:view, data:pair, role:inline
// Owns TargetShareBar.css; no component imports.
//
// A share of a whole as a bar, with a mark at the share it should be. The
// scale is fixed at 0 to 100% of the whole, so bars under each other compare.
// The mark is taller than the bar and has a dark or light edge inside it, so
// it shows on the fill, on the empty track and at both ends.
// ============================================
import { type Component, Show, mergeProps } from "solid-js";
import { clamp } from "../../internal/math/clamp";
import "./TargetShareBar.css";

export interface TargetShareBarProps {
  /** What the share is of, for a screen reader ("Profit"). */
  label: string;
  /** The share it is, in percent of the whole (0 to 100). */
  actual: number;
  /** The share it should be, in percent of the whole. Left out: no mark. */
  target?: number;
  /** The fill's paint. */
  ink: string;
}

const onScale = (percent: number): number => clamp(percent, 0, 100);

export const TargetShareBar: Component<TargetShareBarProps> = (props) => {
  const targetX = () => `${onScale(props.target ?? 0)}%`;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a native <meter> cannot hold this drawing
    <svg
      class="sui-target-share-bar"
      role="meter"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={onScale(props.actual)}
      aria-valuetext={
        props.target === undefined
          ? `${props.actual}%`
          : `${props.actual}%, target ${props.target}%`
      }
    >
      <rect
        class="sui-target-share-bar__track"
        y="4"
        width="100%"
        height="12"
      />
      <rect
        class="sui-target-share-bar__fill"
        y="4"
        width={`${onScale(props.actual)}%`}
        height="12"
        fill={props.ink}
      />
      <Show when={props.target !== undefined}>
        <line
          class="sui-target-share-bar__edge"
          x1={targetX()}
          x2={targetX()}
          y1="4"
          y2="16"
        />
        <line
          class="sui-target-share-bar__mark"
          x1={targetX()}
          x2={targetX()}
          y1="0"
          y2="20"
        />
      </Show>
    </svg>
  );
};

export type TargetShareBarOverrides = Pick<TargetShareBarProps, "ink">;
export type TargetShareBarDataProps = Omit<
  TargetShareBarProps,
  keyof TargetShareBarOverrides
>;

/** Bakes the fill's paint in. */
export function createTargetShareBar(
  defaults: TargetShareBarOverrides,
): Component<TargetShareBarDataProps> {
  return (props) => <TargetShareBar {...mergeProps(defaults, props)} />;
}

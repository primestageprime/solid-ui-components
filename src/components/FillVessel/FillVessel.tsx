// ============================================
// FillVessel — Atomic (Depth 1)
// Tags: shows:gauge, shows:progress, does:view, data:pair, role:inline
// Owns FillVessel.css; no component imports.
//
// A bucket that fills to a level. The scale is fixed: the floor is 0 and the
// rim is `capacity`, whatever the level is. So vessels with one `capacity`
// compare by height. A level over capacity stops at the rim, and the words
// still say the true figure.
// ============================================
import { type Component, mergeProps } from "solid-js";
import { clamp } from "../../internal/math/clamp";
import { WALL_POINTS, fillPoints, filledShare } from "./geometry";
import "./FillVessel.css";

export interface FillVesselProps {
  /** What the vessel holds, for a screen reader ("Tax"). */
  label: string;
  /** How much is in it, in the unit of `capacity`. */
  level: number;
  /** What it holds when full: the rim. */
  capacity: number;
  /** The level in words ("$4,200 of $10,000"). Default "4200 of 10000". */
  valueText?: string;
  /** The fill's paint. */
  ink: string;
}

export const FillVessel: Component<FillVesselProps> = (props) => (
  // biome-ignore lint/a11y/useSemanticElements: a native <meter> cannot hold this drawing
  <svg
    class="sui-fill-vessel"
    viewBox="0 0 64 64"
    role="meter"
    aria-label={props.label}
    aria-valuemin={0}
    aria-valuemax={props.capacity}
    aria-valuenow={clamp(props.level, 0, props.capacity)}
    aria-valuetext={props.valueText ?? `${props.level} of ${props.capacity}`}
  >
    <polygon class="sui-fill-vessel__room" points={fillPoints(1)} />
    <polygon
      class="sui-fill-vessel__fill"
      points={fillPoints(filledShare(props.level, props.capacity))}
      fill={props.ink}
    />
    <polyline class="sui-fill-vessel__wall" points={WALL_POINTS} />
  </svg>
);

export type FillVesselOverrides = Pick<FillVesselProps, "ink">;
export type FillVesselDataProps = Omit<
  FillVesselProps,
  keyof FillVesselOverrides
>;

/** Bakes the fill's paint in. */
export function createFillVessel(
  defaults: FillVesselOverrides,
): Component<FillVesselDataProps> {
  return (props) => <FillVessel {...mergeProps(defaults, props)} />;
}

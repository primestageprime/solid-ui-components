// ============================================
// FillVessel — Atomic (Depth 1)
// Tags: shows:gauge, shows:progress, does:view, data:pair, role:inline
// Owns FillVessel.css; no component imports.
//
// A bucket that fills to a level. The floor is 0 and the rim is `capacity`.
// Vessels given one `fullScale` are drawn on one scale, so a bigger capacity
// is a taller bucket. A level over capacity stops at the rim, and the words
// still say the true figure.
// ============================================
import { type Component, Show, createMemo, mergeProps } from "solid-js";
import { clamp } from "../../internal/math/clamp";
import { bodyHeight, filledShare, vesselDrawing } from "./geometry";
import "./FillVessel.css";

export interface FillVesselProps {
  /** What the vessel holds, for a screen reader ("Tax"). */
  label: string;
  /** How much is in it, in the unit of `capacity`. */
  level: number;
  /** What it holds when full: the rim. */
  capacity: number;
  /**
   * The amount that stands at the variant's full height. Give vessels that
   * compare one value: their heights then follow their capacities. Without
   * it the vessel stands at full height whatever it holds.
   */
  fullScale?: number;
  /** The level in words ("$4,200 of $10,000"). Default "4200 of 10000". */
  valueText?: string;
  /** The fill's paint. */
  ink: string;
  /** The width, in pixels. */
  width: number;
  /** The height of a bucket that holds `fullScale`, in pixels. */
  tall: number;
}

export const FillVessel: Component<FillVesselProps> = (props) => {
  const drawing = createMemo(() =>
    vesselDrawing(
      props.width,
      bodyHeight(props.capacity, props.fullScale ?? props.capacity, props.tall),
      filledShare(props.level, props.capacity),
    ),
  );
  return (
    // biome-ignore lint/a11y/useSemanticElements: a native <meter> cannot hold this drawing
    <svg
      class="sui-fill-vessel"
      width={props.width}
      height={drawing().height}
      viewBox={`0 0 ${props.width} ${drawing().height}`}
      role="meter"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={props.capacity}
      aria-valuenow={clamp(props.level, 0, props.capacity)}
      aria-valuetext={props.valueText ?? `${props.level} of ${props.capacity}`}
    >
      <path class="sui-fill-vessel__handle" d={drawing().handle} />
      <path
        class="sui-fill-vessel__shell"
        d={drawing().shell}
        stroke={props.ink}
      />
      <path
        class="sui-fill-vessel__water"
        d={drawing().water}
        fill={props.ink}
      />
      <Show when={drawing().water}>
        <line
          class="sui-fill-vessel__surface"
          x1={drawing().surface.x1}
          x2={drawing().surface.x2}
          y1={drawing().surface.y}
          y2={drawing().surface.y}
          stroke={props.ink}
        />
      </Show>
    </svg>
  );
};

export type FillVesselOverrides = Pick<
  FillVesselProps,
  "ink" | "width" | "tall"
>;
export type FillVesselDataProps = Omit<
  FillVesselProps,
  keyof FillVesselOverrides
>;

/** Bakes the fill's paint and the size in. */
export function createFillVessel(
  defaults: FillVesselOverrides,
): Component<FillVesselDataProps> {
  return (props) => <FillVessel {...mergeProps(defaults, props)} />;
}

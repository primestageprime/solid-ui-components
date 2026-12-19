// ============================================
// PaySlider expand — the geometry of a track that grows while it is dragged
// ============================================
// A pointer that grabs the handle widens the track by `factor` (Adlai,
// 2026-12-18: more room to pull on the handle for finer control). The wide
// track re-centres on the grab: the held value stays exactly under the
// pointer, so nothing jumps. Each pixel then moves the pay `factor` times
// less. The wide track is shown only through a window clamped to `bounds`
// (the viewport less a margin); a value outside the window is out of reach
// until the pointer lets go and grabs again.
// Pure functions: the component measures, these map.
// ============================================
import type { PayRange } from "./PaySlider";

export interface ExpandInput {
  /** The track's left edge and width now, in viewport px. */
  readonly trackLeft: number;
  readonly trackWidth: number;
  /** The track's domain. */
  readonly domain: PayRange;
  /** The value the pointer holds (the handle's value). */
  readonly grab: number;
  /** The pointer's x at the grab. */
  readonly pointerX: number;
  /** How many times wider the track grows. */
  readonly factor: number;
  /** The least width the wide track takes, px (0: none). */
  readonly minWidth?: number;
  /** The x span the wide track may show in. */
  readonly bounds: readonly [number, number];
}

/** The wide track: where its domain's start stands (`x0`), its width, and
 *  the clamped window that shows it. */
export interface ExpandedScale {
  readonly x0: number;
  readonly width: number;
  readonly windowLeft: number;
  readonly windowRight: number;
}

const span = (d: PayRange): number => d[1] - d[0];

/** Lay the wide track so `grab` stands at `pointerX`. */
export const expandedScaleOf = (input: ExpandInput): ExpandedScale => {
  const width = Math.max(input.trackWidth * input.factor, input.minWidth ?? 0);
  const share =
    span(input.domain) === 0
      ? 0.5
      : (input.grab - input.domain[0]) / span(input.domain);
  const x0 = input.pointerX - share * width;
  return {
    x0,
    width,
    windowLeft: Math.max(input.bounds[0], x0),
    windowRight: Math.min(input.bounds[1], x0 + width),
  };
};

/** The track as it is now (factor 1), as a scale. */
export const restingScaleOf = (
  trackLeft: number,
  trackWidth: number,
): ExpandedScale => ({
  x0: trackLeft,
  width: trackWidth,
  windowLeft: trackLeft,
  windowRight: trackLeft + trackWidth,
});

/** The value at `x` on a scale; `x` is held inside the scale's window. */
export const valueAtX = (
  scale: ExpandedScale,
  domain: PayRange,
  x: number,
): number => {
  const held = Math.min(scale.windowRight, Math.max(scale.windowLeft, x));
  return scale.width === 0
    ? domain[0]
    : domain[0] + ((held - scale.x0) / scale.width) * span(domain);
};

/** Where `v` stands on a scale, in viewport px. */
export const xOfValue = (
  scale: ExpandedScale,
  domain: PayRange,
  v: number,
): number =>
  span(domain) === 0
    ? scale.x0 + scale.width / 2
    : scale.x0 + ((v - domain[0]) / span(domain)) * scale.width;

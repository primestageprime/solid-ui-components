// The drawing of a FillVessel as plain numbers, in pixels: a handle over an
// open bucket whose walls lean in toward a flat floor.
import { clamp } from "../../internal/math/clamp";

/** The room above the rim for the handle. */
export const RIM_Y = 16;
/** The height of a vessel too small to see. */
const LEAST_HEIGHT = 3;
const MOST_TAPER = 10;
const TAPER_PER_HEIGHT = 0.12;

/** `level / capacity` in 0..1. A vessel with no capacity is empty. */
export const filledShare = (level: number, capacity: number): number =>
  capacity > 0 ? clamp(level / capacity, 0, 1) : 0;

/**
 * The height of the bucket from rim to floor. `fullScale` is the amount that
 * stands `tall` pixels high, so vessels with one `fullScale` share one scale.
 */
export const bodyHeight = (
  capacity: number,
  fullScale: number,
  tall: number,
): number =>
  Math.max(LEAST_HEIGHT, fullScale > 0 ? (capacity / fullScale) * tall : 0);

export interface VesselDrawing {
  /** The box the drawing needs. */
  height: number;
  handle: string;
  shell: string;
  water: string;
  /** The water's surface: its left end, right end and height. */
  surface: { x1: number; x2: number; y: number };
}

/** A bucket `width` wide and `body` high, filled to `share` of its height. */
export const vesselDrawing = (
  width: number,
  body: number,
  share: number,
): VesselDrawing => {
  const floor = body + RIM_Y;
  const taper = Math.min(MOST_TAPER, body * TAPER_PER_HEIGHT);
  const inset = (y: number): number => (taper * (y - RIM_Y)) / body;
  const below = (y: number): string =>
    `M${inset(y)} ${y}L${width - inset(y)} ${y}L${width - taper} ${floor}L${taper} ${floor}Z`;
  const y = floor - share * body;
  return {
    height: floor + 2,
    handle: `M6 ${RIM_Y}Q${width / 2} ${RIM_Y - 24} ${width - 6} ${RIM_Y}`,
    shell: below(RIM_Y),
    water: share > 0 ? below(y) : "",
    surface: { x1: inset(y), x2: width - inset(y), y },
  };
};

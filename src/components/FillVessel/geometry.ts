// The drawing of a FillVessel as plain numbers, in its 64 x 64 box: an open
// top, walls that lean out, and a flat floor.
import { clamp } from "../../internal/math/clamp";

const FLOOR = { left: 12, right: 52, y: 60 };
const RIM = { left: 4, right: 60, y: 4 };

const between = (from: number, to: number, share: number): number =>
  from + (to - from) * share;

/** `level / capacity` in 0..1. A vessel with no capacity is empty. */
export const filledShare = (level: number, capacity: number): number =>
  capacity > 0 ? clamp(level / capacity, 0, 1) : 0;

/** The corners of the filled part. Height, not area, is linear in `share`. */
export const fillPoints = (share: number): string => {
  const y = between(FLOOR.y, RIM.y, share);
  const left = between(FLOOR.left, RIM.left, share);
  const right = between(FLOOR.right, RIM.right, share);
  return `${FLOOR.left},${FLOOR.y} ${FLOOR.right},${FLOOR.y} ${right},${y} ${left},${y}`;
};

/** The two walls and the floor, open at the rim. */
export const WALL_POINTS = `${RIM.left},${RIM.y} ${FLOOR.left},${FLOOR.y} ${FLOOR.right},${FLOOR.y} ${RIM.right},${RIM.y}`;

/**
 * Layout law: time flows top to bottom on phones.
 *
 *   direction(width, asked) = asked ?? (phone width ? down : right)
 *
 * Any view that draws time along an axis takes its direction from here. A
 * downward layout is the rightward one with the axes swapped, earlier higher.
 */
export type TimeDirection = "right" | "down";

/** Phone width is this many pixels and under. */
export const PHONE_MAX_WIDTH_PX = 640;

export const PHONE_MEDIA_QUERY = `(max-width: ${PHONE_MAX_WIDTH_PX}px)`;

export function timeDirection(
  isPhone: boolean,
  asked?: TimeDirection,
): TimeDirection {
  return asked ?? (isPhone ? "down" : "right");
}

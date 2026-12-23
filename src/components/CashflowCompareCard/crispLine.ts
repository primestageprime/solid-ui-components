// crispLine — where a thin line goes so that it has one thickness on every day.
// Pure. A line whose edge is part of the way across a screen pixel is drawn
// over one more pixel, so it looks thicker on some days than on others.

/** The middle of a line of `width` px near `at`, with its first edge on a screen
 *  pixel. `ratio` is the screen pixels in one CSS px. */
export const crispMiddle = (at: number, width: number, ratio: number): number =>
  Math.round((at - width / 2) * ratio) / ratio + width / 2;

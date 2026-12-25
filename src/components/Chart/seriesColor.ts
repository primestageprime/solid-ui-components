// The colors the charts give their series, in the order they are drawn. A page
// that marks a name with the color of its series reads the rule here.

/** ADR 0003: eight series slots, and a ninth category is a redesign. */
const PALETTE_SLOTS = 8;

/** The color of series `index` where every series has its own bar
 *  (`TargetBarChart`). The ninth takes the first color again. */
export const barSeriesColor = (index: number): string =>
  `var(--sui-series-${(index % PALETTE_SLOTS) + 1})`;

/** The color of band `index` of a stack, bottom first (`StackedTimelineChart`,
 *  `SlotStackChart`). The ninth takes the color of the text: a repeated color
 *  in one stack would read as the same series. */
export const stackSeriesColor = (index: number): string =>
  index < PALETTE_SLOTS
    ? `var(--sui-series-${index + 1}, currentColor)`
    : "currentColor";

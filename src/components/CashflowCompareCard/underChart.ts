// underChart — where the panel under a narrow chart goes, in viewport px. Pure.

/** From the chart to the panel, and from the panel to the viewport's edge. */
const GAP = 4;
const EDGE = 8;

/** The least height for the panel, in px: the day and about four lines. */
const LEAST = 120;

interface Extent {
  readonly top: number;
  readonly bottom: number;
}

/** The tallest that the panel can be and not cover the chart. A chart that fills
 *  the viewport leaves no such room, and gets the least height. */
export const underChartRoom = (chart: Extent, viewportHeight: number): number =>
  Math.max(
    viewportHeight - EDGE - (chart.bottom + GAP),
    chart.top - GAP - EDGE,
    LEAST,
  );

/** The panel's top: right under the chart. With no room there it goes above the
 *  chart, and with no room at either place it ends at the viewport's bottom. */
export const underChart = (
  chart: Extent,
  panelHeight: number,
  viewportHeight: number,
): number => {
  const below = chart.bottom + GAP;
  const lowest = viewportHeight - EDGE - panelHeight;
  if (below <= lowest) return below;
  const above = chart.top - GAP - panelHeight;
  return above >= EDGE ? above : Math.max(lowest, EDGE);
};

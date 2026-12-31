// The label ladder when time runs down, in SCREEN pixels of the plot (x along
// the values, y along time), so a label takes the room it really takes.
//   end captions ("right" items): rows past the plot's far end of time, each
//     centred on its value, the first row with room.
//   all others: the ordinary ladder, beside its point, clear of every line.
import { filter, map, sortBy } from "../../fn";
import {
  LABEL_ROW_GAP,
  LABEL_ROW_HEIGHT,
  type ChartLabel,
  type LabelPlacementResult,
  type PlacedLabel,
  type PlotRect,
  type Polyline,
  placeLabels,
  reserveLabelSpace,
} from "./labelPlacement";

/** Gap from the plot's end to the first end-caption row's baseline. */
const END_DROP = 16;

/** The room past the plot's far end that the end captions can need: a row for
 *  each label that names its place there. */
export function endRowsRoom(
  labels: readonly { readonly placement: string }[],
): number {
  const rows = filter((l) => l.placement === "right" || l.placement === "below", labels).length;
  return rows === 0 ? 0 : END_DROP + rows * (LABEL_ROW_HEIGHT + LABEL_ROW_GAP);
}

export function placeDownLabels(
  labels: readonly ChartLabel[],
  plot: PlotRect,
  polylines: readonly Polyline[],
): readonly LabelPlacementResult[] {
  const inPlot = map(
    (l: ChartLabel) => ({ ...l, placement: "body" as const }),
    filter((l: ChartLabel) => l.placement !== "right", labels),
  );
  const ends = sortBy(
    (l: ChartLabel) => l.x,
    filter((l: ChartLabel) => l.placement === "right", labels),
  );
  /** The right edge taken on each row so far. */
  const taken: number[] = [];
  const stacked = map((l: ChartLabel): PlacedLabel => {
    const left = Math.min(
      Math.max(l.x - l.width / 2, plot.left),
      Math.max(plot.left, plot.right - l.width),
    );
    let row = 0;
    while ((taken[row] ?? Number.NEGATIVE_INFINITY) + LABEL_ROW_GAP * 2 > left)
      row += 1;
    taken[row] = left + l.width;
    return {
      kind: "placed",
      lane: row + 1,
      id: l.id,
      x: left,
      y: plot.bottom + END_DROP + row * (LABEL_ROW_HEIGHT + LABEL_ROW_GAP),
      anchor: "start",
      zone: "below",
    };
  }, ends);
  const byId = new Map(
    map(
      (r: LabelPlacementResult) => [r.id, r] as const,
      [...placeLabels(inPlot, plot, polylines, reserveLabelSpace(inPlot)), ...stacked],
    ),
  );
  // `drawnLabels` pairs a result with its label by position: keep the order.
  return map(
    (l: ChartLabel) => byId.get(l.id) ?? { kind: "dropped" as const, id: l.id },
    labels,
  );
}

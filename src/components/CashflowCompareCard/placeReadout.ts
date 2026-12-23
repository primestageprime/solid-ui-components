// placeReadout — where a reading's labels and the hover card go, so that none
// covers another. Pure: the caller measures the widths.
import { find, map, some } from "../../fn";
import type { ReadoutLabel, Span } from "./readout";
import { placeTooltipX } from "../Chart/tooltipPlacement";

/** The height of a label, in px. `ReadoutMarks.css` states the same. */
export const LABEL_HEIGHT = 16;
/** The least distance between the middles of two labels. */
const STEP = LABEL_HEIGHT + 2;
/** From a line to a label beside it. */
const BESIDE = 7;
/** A label past the end of a line starts this far on its other side, so its
 *  text and the line are flush. */
const FLUSH = 5;
/** From the pointer to the hover card, and from a label to the card. */
const CARD_GAP = 12;

export interface PlotBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** The chart's right edge. The card can cover the names, a label can't. */
  readonly frameRight: number;
}
export interface PlacedLabel {
  readonly label: ReadoutLabel;
  readonly left: number;
  /** The label's middle. */
  readonly y: number;
}
type Side = "left" | "right";
/** A box on the chart, in px from its top left corner. */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** The y of each label of a line: past its two ends, and at its middle. A label
 *  with no room past an end moves into the plot, and the others keep clear. */
export const labelRows = (
  { top, bottom, labels }: Pick<Span, "top" | "bottom" | "labels">,
  plot: Pick<PlotBox, "top" | "bottom">,
): Readonly<Record<ReadoutLabel["at"], number>> => {
  const [first, last] = [
    plot.top + LABEL_HEIGHT / 2,
    plot.bottom - LABEL_HEIGHT / 2,
  ];
  const highest = Math.max(top - STEP / 2 - 2, first);
  const lowest = Math.min(bottom + STEP / 2 + 2, last);
  const middle = (top + bottom) / 2;
  if (labels.length === 1)
    return {
      high: highest,
      middle: Math.min(Math.max(middle, first), last),
      low: lowest,
    };
  const needed = labels.length === 3 ? 2 * STEP : STEP;
  const high =
    lowest - highest >= needed
      ? highest
      : Math.min(
          Math.max((highest + lowest - needed) / 2, first),
          Math.max(last - needed, first),
        );
  const low = Math.max(lowest, high + needed);
  return {
    high,
    middle: Math.min(Math.max(middle, high + STEP), low - STEP),
    low,
  };
};

const isPast = (y: number, { top, bottom }: Span): boolean =>
  y + LABEL_HEIGHT / 2 <= top || y - LABEL_HEIGHT / 2 >= bottom;

const labelLeft = (
  span: Span,
  y: number,
  width: number,
  side: Side,
  plot: PlotBox,
): number => {
  const gap = isPast(y, span) ? -FLUSH : BESIDE;
  const wanted = side === "left" ? span.x - gap - width : span.x + gap;
  const edge = Math.min(plot.right + FLUSH, plot.frameRight);
  return Math.max(Math.min(wanted, edge - width), plot.left);
};

/** The least distance between two boxes. */
const CLEAR = STEP - LABEL_HEIGHT;
const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.left + b.width + CLEAR &&
  b.left < a.left + a.width + CLEAR &&
  a.top < b.top + b.height + CLEAR &&
  b.top < a.top + a.height + CLEAR;

/** The side of its line that has room for the labels: the side it asks for
 *  first, then the other. */
const sideWithRoom = (span: Span, width: number, plot: PlotBox): Side => {
  const fits = {
    left: span.x - BESIDE - width >= plot.left,
    right: span.x + BESIDE + width <= plot.right,
  };
  const other = span.side === "left" ? "right" : "left";
  return fits[span.side] || !fits[other] ? span.side : other;
};

const widest = (widths: readonly number[]): number => Math.max(0, ...widths);

export interface PlacedCard {
  readonly left: number;
  /** The side that the labels go to. */
  readonly side: Side;
}

/** The hover card on one side of the pointer and the labels on the other. Near
 *  an edge both go to the same side, the labels first. With no room for either
 *  the card covers what it must. */
export const placeCard = (
  x: number,
  cardWidth: number,
  labelWidth: number,
  plot: PlotBox,
): PlacedCard => {
  const beside = labelWidth === 0 ? 0 : BESIDE + labelWidth;
  const past = beside === 0 ? CARD_GAP : beside + CARD_GAP;
  const [right, left] = [plot.frameRight - cardWidth, 0];
  const choices: readonly (PlacedCard & { readonly fits: boolean })[] = [
    {
      left: x + CARD_GAP,
      side: "left",
      fits: x + CARD_GAP <= right && x - beside >= plot.left,
    },
    {
      left: x - CARD_GAP - cardWidth,
      side: "right",
      fits: x - CARD_GAP - cardWidth >= left && x + beside <= plot.right,
    },
    { left: x + past, side: "right", fits: x + past <= right },
    {
      left: x - past - cardWidth,
      side: "left",
      fits: x - past - cardWidth >= left,
    },
  ];
  const chosen = find((choice) => choice.fits, choices);
  if (chosen) return { left: chosen.left, side: chosen.side };
  const pinned = placeTooltipX({
    anchorX: x,
    tipWidth: cardWidth,
    offsetX: CARD_GAP,
    boundsLeft: 0,
    boundsRight: plot.frameRight,
  });
  return { left: pinned, side: pinned >= x ? "left" : "right" };
};

/**
 * A place for each label. `widths` has one array for each line, with the width
 * of each of its labels. The first line's labels get the best places. A label
 * that would cover another, or that `card` would cover, moves up or down by the
 * least it can. `taken` has the boxes that are there already, such as the names of
 * the marked days. With no free place it can be under the card, but two labels
 * still keep clear of each other.
 */
export const placeLabels = (
  spans: readonly Span[],
  widths: readonly (readonly number[])[],
  plot: PlotBox,
  card: Box | null = null,
  taken: readonly Box[] = [],
): readonly PlacedLabel[] => {
  const placed: PlacedLabel[] = [];
  const boxes: Box[] = [...taken];
  const shifts = map(
    (_, k: number) => (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * 2,
    Array.from({ length: Math.ceil(plot.bottom - plot.top) }),
  );
  for (const [s, span] of spans.entries()) {
    const ofSpan = widths[s] ?? [];
    const side = sideWithRoom(span, widest(ofSpan), plot);
    const rows = labelRows(span, plot);
    for (const [i, label] of span.labels.entries()) {
      const width = ofSpan[i] ?? 0;
      const boxAt = (y: number): Box => ({
        left: labelLeft(span, y, width, side, plot),
        top: y - LABEL_HEIGHT / 2,
        width,
        height: LABEL_HEIGHT,
      });
      const clearOf = (others: readonly Box[]) => (by: number) => {
        const box = boxAt(rows[label.at] + by);
        return (
          box.top >= plot.top &&
          box.top + box.height <= plot.bottom &&
          !some((other: Box) => overlaps(box, other), others)
        );
      };
      const shift =
        (card === null ? undefined : find(clearOf([...boxes, card]), shifts)) ??
        find(clearOf(boxes), shifts) ??
        0;
      const y = rows[label.at] + shift;
      const box = boxAt(y);
      boxes.push(box);
      placed.push({ label, left: box.left, y });
    }
  }
  return placed;
};

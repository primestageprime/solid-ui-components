// ============================================
// The rows of a dial card in a `DialCardStrip` — pure data, no DOM, no Solid.
//
// Lowercase `.ts` ON PURPOSE (the same disposition as MarkedSlider/
// geometry.ts): data, not a component. The Layout variants that draw these
// rows read their heights from here, and `DialScale` reads the same numbers
// to place the shared axis beside the dials, so the axis and the dials cannot
// drift apart.
//
// THE CARD, TOP TO BOTTOM (the approved payroll prototype, version 82, owner
// 2026-12-02). Every row has a stated height; the dial takes the rest.
//
//   card border + padding   1 + 4
//   name row                3 above, 16px per line (1 or 2 lines, shared)
//   head-count row          2 above, 20 tall, -5 below
//   dial                    the rest, at least 96 (MIN_FILL_DIAL_HEIGHT)
//   readout row             16
//   total row               18
//   button row              36 (30px buttons at its bottom)
//   card padding + border   4 + 1
// ============================================

import { some } from "../../fn";

/** The card's border (1px) and padding (4px, `--sui-space-1`) on each side. */
export const STRIP_CARD_BORDER = 1;
export const STRIP_CARD_PADDING = 4;
export const STRIP_CARD_INSET = STRIP_CARD_BORDER + STRIP_CARD_PADDING;

/** The space above the name row. */
export const STRIP_NAME_TOP = 3;
/** One line of the name (13px text on a 16px line). */
export const STRIP_NAME_LINE = 16;

/** The head-count row: its height and its margins above and below. The
 *  negative margin below makes the gap above and below the digit about 8px,
 *  the same as the gap under the total. 20px tall (Peter, 2026-12-02: at
 *  least 1rem, the prototype's 20px), so both ▲▼ show whole. */
export const STRIP_COUNT_ROW = 20;
export const STRIP_COUNT_ABOVE = 2;
export const STRIP_COUNT_BELOW = -5;

/** The rows under the dial. */
export const STRIP_READOUT_ROW = 16;
export const STRIP_TOTAL_ROW = 18;
export const STRIP_BUTTON_ROW = 36;

/**
 * Where the ONES digit of the head count sits, in px left of the count
 * field's right edge. The field puts the figure 31px in from its right edge
 * (1px border, the 20px ▲▼ column and its 1px rule, 8px padding, plus 1px of
 * rounding — the same 31px `HeadCountText` pads by), and a 12px mono digit is
 * 7.2px wide, so the digit's centre is 31 + 3.6 in. The field ends this far
 * right of the dial's line, so the digit is centred on the line.
 */
export const HEAD_ONES_CENTER = 31 + 3.6;
/** The gap between the count field and the split button after it. */
export const HEAD_ACTION_GAP = 4;
/** The head-count field's width (`HeadCountInput`, `HeadCountText`: 79px). */
export const HEAD_FIELD_WIDTH = 79;

/**
 * A change mark's badge (the payroll change marks, owner 2026-12-03): a pill
 * 14px tall, centred on the edge it marks, so 7px of it stands out past that
 * edge.
 */
export const MARK_HEIGHT = 14;
/**
 * How far a head-count badge's right edge sits right of the count field's
 * left corner: half a one-character badge, so that badge is centred on the
 * corner and a longer one grows to the left.
 */
export const HEAD_MARK_INSET = 7;
/**
 * The room above the cards in a strip (`FillScrollXBox`), so a badge on a
 * card's top border is not cut off: the 7px that stand out, plus 1px.
 */
export const STRIP_MARK_ROOM = 8;
/** A strip card's corner radius (`radius: "md"`, Surface.css). */
export const STRIP_CARD_RADIUS = 8;
/**
 * A group card's folder tab (the approved group look 9, owner 2026-12-03):
 * the small tab round the roll-out chevron, open toward the card's right.
 */
export const FOLDER_TAB_WIDTH = 15;
export const FOLDER_TAB_HEIGHT = 30;
export const FOLDER_TAB_RADIUS = 6;

/** How many lines every name row in one strip takes. */
export type NameLines = 1 | 2;

/**
 * A name longer than this many characters wraps to two lines (13px semibold
 * in a 102px row). An estimate, not a measure: the prototype's rule, and the
 * FALLBACK where nothing is laid out (jsdom, the first frame). A laid-out
 * strip measures instead (`nameLinesFor`).
 */
export const NAME_WRAP_CHARS = 14;

/** Two lines when ANY of the names wraps, else one. */
export const nameLinesOf = (names: Iterable<string>): NameLines =>
	some((name) => name.length > NAME_WRAP_CHARS, Array.from(names)) ? 2 : 1;

/** How wide a text is drawn, in px. */
export type MeasureText = (text: string) => number;

/** A real measure of the names: the text's width and the room it has. */
export interface NameFit {
  readonly measure: MeasureText;
  /** The name row's inner width, in px. */
  readonly room: number;
}

/**
 * Two lines when ANY name is drawn wider than the name row's inner width,
 * else one. Without a measure (`null`: nothing laid out), the length rule
 * (`nameLinesOf`).
 */
export const nameLinesFor = (
  names: Iterable<string>,
  fit: NameFit | null,
): NameLines => {
  if (fit === null) return nameLinesOf(names);
  return some((name) => fit.measure(name) > fit.room, Array.from(names))
    ? 2
    : 1;
};

/** The name row's height for `lines` lines. */
export const stripNameRowHeight = (lines: NameLines): number =>
	STRIP_NAME_LINE * lines;

/** The dial's top, in px below the card's outer top edge. */
export const stripDialTop = (lines: NameLines): number =>
	STRIP_CARD_INSET +
	STRIP_NAME_TOP +
	stripNameRowHeight(lines) +
	STRIP_COUNT_ABOVE +
	STRIP_COUNT_ROW +
	STRIP_COUNT_BELOW;

/** The dial's bottom, in px above the card's outer bottom edge. */
export const STRIP_DIAL_BOTTOM =
	STRIP_READOUT_ROW + STRIP_TOTAL_ROW + STRIP_BUTTON_ROW + STRIP_CARD_INSET;

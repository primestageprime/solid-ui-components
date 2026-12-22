// ============================================
// FoldingSegmentedControl's fold decision — pure (Depth 0). No Solid, no DOM.
//
// Two rules, each tested by a table in fold.test.ts:
//
//   • ROOM is the width the row would give the control if the control took
//     every free pixel and the siblings kept theirs: the row's content width,
//     minus each fixed sibling's width, minus the gaps between the row's
//     items. A GROWING sibling (a spacer, `flex-grow > 0`) holds only free
//     space, so its width is not taken away. The control's own box is not an
//     input, so the room does not change when the control changes form: the
//     fold cannot oscillate at the boundary.
//   • FORM: the bar when its cached natural width fits the room, else the
//     menu. No measurement (a 0 bar or no layout) is `null`: the caller keeps
//     what it shows rather than folding on no evidence.
// ============================================
import { sum } from "../../fn";

export interface FoldingRoomInput {
  /** The row's content width (clientWidth minus horizontal padding), px. */
  rowContentWidth: number;
  /** The width of each sibling that does NOT grow, px. */
  fixedSiblingWidths: readonly number[];
  /** The row's column gap, px. */
  gapPx: number;
  /** Every item the row lays out, the control and growing siblings included. */
  itemCount: number;
}

/** The width free for the control in its row, px; never below 0. */
export function foldingRoom(input: FoldingRoomInput): number {
  const { rowContentWidth, fixedSiblingWidths, gapPx, itemCount } = input;
  const gaps = gapPx * Math.max(0, itemCount - 1);
  return Math.max(0, rowContentWidth - sum(fixedSiblingWidths) - gaps);
}

export type FoldingForm = "bar" | "menu";

export interface FoldingFormInput {
  /** The bar's natural width, cached while the bar was on the page, px. */
  barWidth: number;
  /** The room from `foldingRoom`, or null when the row has no layout. */
  room: number | null;
}

/** "bar" when the bar fits, "menu" when not, null when nothing is known. */
export function foldingForm(input: FoldingFormInput): FoldingForm | null {
  const { barWidth, room } = input;
  if (barWidth <= 0 || room === null) return null;
  return barWidth <= room ? "bar" : "menu";
}

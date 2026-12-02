// ============================================
// The measure behind a strip's shared name lines — DOM reads, no Solid.
//
// Lowercase `.ts` ON PURPOSE: a helper, not a component entry.
//
// A strip gives every card two name lines when ANY name is drawn wider than
// the name row's inner width (stripRows.ts, `nameLinesFor`). This file reads
// the two inputs from a laid-out strip: the name's FONT (from a name label,
// `data-dial-name`) and the ROOM (a name row, `data-strip-name-row`, less its
// padding and less the padding and borders of everything between the row
// and the label, such as the pressable name's button). Nothing laid out
// (jsdom, the first frame), it answers `null` and the strip falls back to the
// length rule.
// ============================================
import { find } from "../../fn";
import { measurerFor } from "../MutationSliders/fitName";
import type { NameFit } from "../MutationSliders/stripRows";

const px = (v: string): number => Number.parseFloat(v) || 0;

/** The horizontal padding and border of an element, in px. */
const sidesOf = (el: Element): number => {
  const cs = getComputedStyle(el);
  return (
    px(cs.paddingLeft) +
    px(cs.paddingRight) +
    px(cs.borderLeftWidth) +
    px(cs.borderRightWidth)
  );
};

/** The font a label draws in, from its longhands (see dial.tsx: Chrome
 *  answers "" for the `font` shorthand when tabular figures are set). */
const fontOf = (el: Element): string => {
  const cs = getComputedStyle(el);
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
};

/** The name fit of the strip in `root`, or `null` when nothing is laid out. */
export const nameFitIn = (root: Element): NameFit | null => {
  const row = find(
    (el) => el.clientWidth > 0,
    Array.from(root.querySelectorAll<HTMLElement>("[data-strip-name-row]")),
  );
  const label = row?.querySelector("[data-dial-name]");
  if (row === undefined || label === null || label === undefined) return null;
  let between = 0;
  for (
    let el = label.parentElement;
    el !== null && el !== row;
    el = el.parentElement
  ) {
    between += sidesOf(el);
  }
  const cs = getComputedStyle(row);
  const room =
    row.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - between;
  const measure = measurerFor(fontOf(label));
  return measure === null || room <= 0 ? null : { measure, room };
};

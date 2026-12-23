// ============================================
// The control's room in its row — the DOM read that feeds `foldingRoom`.
//
// The control measures its PARENT, not its own box: a control that grew to
// fill the row would push its siblings (SubHeader's "for" text and scenario
// combo) to the far edge. So the box stays its natural size, and the room is
// read from the row: its content width, less every fixed sibling and every
// gap. A sibling that grows (SubHeader's spacer) holds only free space and is
// not taken away. Out-of-flow siblings (`display: none`, absolute, fixed) take
// no room and are skipped.
// ============================================
import { filter, map } from "../../fn";
import { foldingRoom } from "./fold";

const px = (value: string): number => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};

/**
 * The row's inner width with its fraction. `clientWidth` and `offsetWidth` are
 * rounded, so in a row that hugs its content (202.45px) a bar that fits exactly
 * reads as too wide. A transform scales the rect and not `offsetWidth`; there
 * the rounded width stands.
 */
const innerWidth = (row: HTMLElement): number => {
  const lost = row.getBoundingClientRect().width - row.offsetWidth;
  return row.clientWidth + (Math.abs(lost) < 1 ? lost : 0);
};

const inFlow = (style: CSSStyleDeclaration): boolean =>
  style.display !== "none" &&
  style.position !== "absolute" &&
  style.position !== "fixed";

/** The children of `row` the row lays out. */
const flowItems = (row: Element): Element[] =>
  filter(
    (el: Element) => inFlow(getComputedStyle(el)),
    Array.from(row.children),
  );

/**
 * The width free for `self` in its parent row, px, or null when the row has
 * no layout (no parent, or a 0-wide row: jsdom, SSR, a hidden ancestor).
 */
export function measureRowRoom(self: HTMLElement): number | null {
  const row = self.parentElement;
  if (!row || row.clientWidth <= 0) return null;
  const rowStyle = getComputedStyle(row);
  const items = flowItems(row);
  const fixedSiblings = filter(
    (el: Element) => el !== self && px(getComputedStyle(el).flexGrow) <= 0,
    items,
  );
  return foldingRoom({
    rowContentWidth:
      innerWidth(row) -
      px(rowStyle.paddingLeft) -
      px(rowStyle.paddingRight),
    fixedSiblingWidths: map(
      (el: Element) => el.getBoundingClientRect().width,
      fixedSiblings,
    ),
    gapPx: px(rowStyle.columnGap),
    itemCount: items.length,
  });
}

/** The row's in-flow children other than `self`: what can change the room. */
export function rowSiblings(self: HTMLElement): Element[] {
  const row = self.parentElement;
  if (!row) return [];
  return filter((el: Element) => el !== self, Array.from(row.children));
}

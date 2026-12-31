// ============================================
// NavTabs' decisions — pure (Depth 0). No Solid, no DOM.
//
// `navFold` is Tabs' fold (../Tabs/fold.ts) plus one rule: a `menuOnly` tab is
// in the menu whatever the room, unless it is the current one. So:
//
//   • What fits stays in the strip. What does not goes into the menu.
//   • The current tab always shows in the strip.
//   • Neither list is ever reordered.
//   • A `menuOnly` tab keeps the menu on the page, so the menu's room is held
//     back even when every other tab fits.
//   • No layout (every tab measures 0) folds nothing but the `menuOnly` tabs.
//
// `tabForKey` is the tablist keyboard rule: which tab a key moves to.
// ============================================
import { filter, map, sum } from "../../fn";
import { type TabsFold, type TabsFoldInput, tabsFold } from "../Tabs/fold";

export interface NavFoldInput extends TabsFoldInput {
  /** Indices of the tabs that live in the menu whatever the room. */
  readonly menuOnly: readonly number[];
}

/** Which tabs show in the strip and which are in the menu, both ascending. */
export function navFold(input: NavFoldInput): TabsFold {
  const { containerWidth, tabWidths, kebabReservePx, activeIndex } = input;
  const all = Array.from({ length: tabWidths.length }, (_, i) => i);
  const tucked = new Set(
    filter((i: number) => i !== activeIndex, [...input.menuOnly]),
  );
  const open = filter((i: number) => !tucked.has(i), all);
  const forced = tucked.size > 0;
  // A menu that is always there takes its room off the strip up front.
  const fold = tabsFold({
    gapPx: input.gapPx,
    tabWidths: map((i: number) => tabWidths[i], open),
    activeIndex: open.indexOf(activeIndex),
    containerWidth: forced ? containerWidth - kebabReservePx : containerWidth,
    kebabReservePx: forced ? 0 : kebabReservePx,
  });
  const inline = new Set(
    fold ? map((i: number) => open[i], fold.inline) : open,
  );
  return {
    inline: filter((i: number) => inline.has(i), all),
    overflow: filter((i: number) => !inline.has(i), all),
  };
}

/** The width of all these tabs side by side. */
export const unfoldedPx = (widths: readonly number[], gapPx: number): number =>
  sum(widths) + Math.max(0, widths.length - 1) * gapPx;

/** The tab that `key` moves to from `from`, or `undefined` for any other key. */
export function tabForKey(
  key: string,
  ids: readonly string[],
  from: string,
): string | undefined {
  const n = ids.length;
  if (n === 0) return undefined;
  const at = Math.max(0, ids.indexOf(from));
  switch (key) {
    case "ArrowRight":
      return ids[(at + 1) % n];
    case "ArrowLeft":
      return ids[(at - 1 + n) % n];
    case "Home":
      return ids[0];
    case "End":
      return ids[n - 1];
    default:
      return undefined;
  }
}

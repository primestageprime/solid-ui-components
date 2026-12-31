// ============================================
// The top bar's room — a context (Depth 0).
//
// AppTopBar measures itself: the BAR's width, not the window's.
//
// A narrow bar has no room for `beforeActions`. The account menu in the bar
// reads it with `useBarFolded()` and shows it under the email.
//
// EXTRA BUTTONS SHOW ONLY WHILE THE NAV HAS ITS WHOLE WIDTH. A part of the bar
// that also has a home in the account menu asks `useBarExtras()`. NavTabs says
// how wide all its tabs are, so the buttons go into the menu before the first
// tab goes into the nav's own menu. Nothing here is a fixed width.
// ============================================
import { trackedEffect, createContext, createSignal, onCleanup, useContext } from "../../internal/solid-compat";
import type { Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { observeSize } from "../../internal/dom/observeSize";

/** A bar less wide than this is narrow: a phone, not a tablet. */
export const BAR_NARROW_BELOW_PX = 600;

export const BarFoldedContext = createContext<Accessor<JSX.Element>>(
  () => undefined,
);

/** What the narrow top bar hands to its account menu. Else nothing. */
export const useBarFolded = (): Accessor<JSX.Element> =>
  useContext(BarFoldedContext);

export interface BarWidths {
  /** The nav's place in the bar now. */
  readonly navPx: number;
  /** All the nav's tabs side by side. */
  readonly tabsPx: number;
  /** The extra buttons with the gap before them. 0: never drawn yet. */
  readonly extrasPx: number;
  /** Are the extra buttons in the bar now? */
  readonly shown: boolean;
}

/** Is there room for every tab and the extra buttons? The nav's place and the
 *  shown buttons share one width, so the answer is the same before and after the
 *  buttons move, and they never flicker. */
export const extrasFit = ({ navPx, tabsPx, extrasPx, shown }: BarWidths): boolean =>
  navPx + (shown ? extrasPx : 0) >= tabsPx + extrasPx;

/** What a bar's parts tell it, and what it answers. */
export interface BarExtras {
  readonly fit: Accessor<boolean>;
  /** The nav's tabs side by side, px. */
  readonly tabsNeed: (px: number) => void;
  /** The box of the extra buttons, when they are drawn. */
  readonly extras: (el: HTMLElement) => void;
}

/** Outside an AppTopBar nothing measures, and the buttons show. */
const UNMEASURED: BarExtras = { fit: () => true, tabsNeed: () => {}, extras: () => {} };
export const BarExtrasContext = createContext<BarExtras>(UNMEASURED);
export const useBarExtras = (): BarExtras => useContext(BarExtrasContext);

const gapBefore = (el: HTMLElement): number =>
  Number.parseFloat(el.parentElement ? getComputedStyle(el.parentElement).columnGap : "") || 0;

/** `nav`: the nav's place in the bar. */
export const createBarExtras = (nav: Accessor<HTMLElement | undefined>): BarExtras => {
  const [fit, setFit] = createSignal(true);
  const seen: { tabsPx: number; extrasPx: number; extras?: HTMLElement } = { tabsPx: 0, extrasPx: 0 };
  // Every width is read at once, so none is from before the buttons moved.
  const measure = (): void => {
    const box = nav();
    if (!box) return;
    const shown = seen.extras?.isConnected === true;
    if (shown && seen.extras) seen.extrasPx = seen.extras.offsetWidth + gapBefore(seen.extras);
    setFit(extrasFit({ navPx: box.clientWidth, tabsPx: seen.tabsPx, extrasPx: seen.extrasPx, shown }));
  };
  trackedEffect(() => {
    const box = nav();
    if (box) onCleanup(observeSize(box, measure));
  });
  return {
    fit,
    tabsNeed: (px) => {
      if (px === seen.tabsPx) return;
      seen.tabsPx = px;
      queueMicrotask(measure);
    },
    extras: (el) => {
      seen.extras = el;
    },
  };
};

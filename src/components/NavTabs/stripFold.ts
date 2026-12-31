// ============================================
// NavTabs' measuring — a hook (Depth 0). It reads the DOM, asks `navFold`, and
// says which keys show in the strip and which are in the menu.
//
// Same method as Tabs: put every tab back, measure, fold, all before the next
// paint, so the reader never sees the unfolded strip. One difference: the
// menu's list changes only when a fold settles, so the menu's trigger stays
// mounted (and keeps focus) while the strip measures.
// ============================================
import { effectOn, onMount } from "../../internal/solid-compat";
import type { Accessor } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import { filter, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { useBarExtras } from "../PageShell/barRoom";
import { navFold, unfoldedPx } from "./fold";

/** How many boxes around the strip are watched for a change of room. */
const ANCESTORS_WATCHED = 3;

export interface StripState {
  /** Every tab's key, in order. */
  readonly keys: readonly string[];
  /** The key of the tab that must show, if any. */
  readonly current: string | undefined;
  /** Keys that live in the menu whatever the room. */
  readonly menuOnly: readonly string[];
  /** Room held back for the menu's trigger, px. */
  readonly reservePx: number;
}

export interface StripFold {
  readonly strip: (el: HTMLElement) => void;
  readonly list: (el: HTMLElement) => void;
  readonly tab: (key: string) => (el: HTMLElement) => void;
  readonly inline: Accessor<string[]>;
  readonly overflow: Accessor<string[]>;
}

const px = (value: string): number => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};

/** Rounded up, so eight fractional widths never add up short of the strip. */
const naturalWidth = (el: HTMLElement | undefined): number =>
  el ? Math.ceil(el.getBoundingClientRect().width) || el.offsetWidth : 0;

/**
 * @param state what the strip holds now.
 * @param faces anything a tab draws that can change its width. Read to subscribe.
 */
export function createStripFold(
  state: Accessor<StripState>,
  faces: () => unknown,
): StripFold {
  const bar = useBarExtras();
  let strip: HTMLElement | undefined;
  let list: HTMLElement | undefined;
  const tabs = new Map<string, HTMLElement>();

  const decide = (
    s: StripState,
    containerWidth: number,
    widthOf: (key: string) => number,
    gapPx: number,
  ) => {
    const fold = navFold({
      containerWidth,
      tabWidths: map(widthOf, [...s.keys]),
      gapPx,
      kebabReservePx: s.reservePx,
      activeIndex: s.current === undefined ? -1 : s.keys.indexOf(s.current),
      menuOnly: map((k: string) => s.keys.indexOf(k), [...s.menuOnly]),
    });
    return {
      inline: map((i: number) => s.keys[i], fold.inline),
      overflow: map((i: number) => s.keys[i], fold.overflow),
    };
  };

  /** The split with no layout: all in the strip but the menu-only tabs. */
  const unfolded = () => decide(state(), 0, () => 0, 0);

  // null while measuring: every tab that can show is in the strip.
  const [inline, setInline] = createSignal<string[] | null>(null);
  const [overflow, setOverflow] = createSignal<string[]>(unfolded().overflow);

  // Call it outside a reactive scope, where the first write reaches the DOM
  // before the widths are read.
  const measure = () => {
    if (!strip?.isConnected || !list) return;
    setInline(null);
    const box = getComputedStyle(strip);
    const paddingPx = px(box.paddingLeft) + px(box.paddingRight);
    const gapPx = px(getComputedStyle(list).columnGap);
    const s = state();
    const widths = new Map(
      map((key: string) => [key, naturalWidth(tabs.get(key))] as const, [...s.keys]),
    );
    const widthOf = (key: string) => widths.get(key) ?? 0;
    const next = decide(s, strip.clientWidth - paddingPx, widthOf, gapPx);
    const shown = filter(
      (k: string) => k === s.current || !s.menuOnly.includes(k),
      [...s.keys],
    );
    const menuPx = shown.length < s.keys.length ? s.reservePx : 0;
    bar.tabsNeed(paddingPx + unfoldedPx(map(widthOf, shown), gapPx) + menuPx);
    setInline(next.inline);
    setOverflow(next.overflow);
  };

  // A microtask runs after the current update reaches the DOM and before the
  // browser paints. Unlike an animation frame, it also runs in a hidden tab.
  let queued = false;
  let gone = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (!gone) measure();
    });
  };
  onCleanup(() => {
    gone = true;
  });

  effectOn([state, faces],
      () => {
        setInline(null);
        schedule();
      },
      { defer: true },
    );

  onMount(() => {
    // Every tab is in the strip at mount, so the first fold can run now.
    measure();
    // A web font changes every label's width when it loads.
    document.fonts?.ready.then(schedule);
    // In a parent sized by its content a folded strip does not grow with the
    // room by itself, so the boxes around it and the window are watched too.
    window.addEventListener("resize", schedule);
    onCleanup(() => window.removeEventListener("resize", schedule));
    let el: Element | null = strip ?? null;
    for (let depth = 0; el && depth <= ANCESTORS_WATCHED; depth++) {
      onCleanup(observeSize(el, measure));
      el = el.parentElement;
    }
  });

  /** A key the app has since removed is not drawn while a measure is pending. */
  const known = (keys: string[]): string[] => {
    const live = new Set(state().keys);
    return filter((k: string) => live.has(k), keys);
  };

  return {
    strip: (el) => {
      strip = el;
    },
    list: (el) => {
      list = el;
    },
    tab: (key) => (el) => {
      tabs.set(key, el);
    },
    inline: () => known(inline() ?? unfolded().inline),
    overflow: () => known(overflow()),
  };
}

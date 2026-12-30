// ============================================
// RegionGrid — Atomic (Depth 1)
// Tags: does:layout, role:container
// Owns RegionGrid.css; no component imports.
//
// A one-page grid of three named regions that rearranges by ITS OWN width
// (not the window's), so it works the same inside any frame:
//
//   narrow (< mediumAt)     medium (< wideAt)          wide (>= wideAt)
//   ┌───────────────────┐   ┌────────┬──────────┐      ┌──────┬───────────┬──────┐
//   │       main        │   │ aside  │          │      │      │           │      │
//   ├─────────┬─────────┤   ├────────┤   main   │      │ side │   main    │aside │
//   │  side   │  aside  │   │ side   │          │      │      │           │      │
//   └─────────┴─────────┘   └────────┴──────────┘      └──────┴───────────┴──────┘
//
// Narrow with an aside, and under `stackAt` (a phone): `side` would get less than
// its smallest width, so all three regions take the full width in one column.
// `main` and `side` keep the heights they have in narrow. `aside` is under them,
// and here, only here, the grid scrolls.
//
// That is the split "fixed": column widths (side 340–410px, aside 220–250px)
// live in RegionGrid.css. The split "shares" (PanelRegionGrid) has no fixed
// column. Three panels share the width, and `side` keeps its full height:
//
//   narrow (< mediumAt)           medium and wide
//   ┌───────┬──────────────┐      ┌───────┬──────────────┬───────┐
//   │       │     main     │      │       │              │       │
//   │ side  ├──────────────┤      │ side  │     main     │ aside │
//   │       │    aside     │      │       │              │       │
//   └───────┴──────────────┘      └───────┴──────────────┴───────┘
//    1 : 2, rows 1.618 : 1         1 : 2 : 1
//
// `main` always takes the remaining width. `side` is the working column,
// `aside` a short summary. With no `aside`, the grid has two regions and the
// side column takes the full height in every arrangement but "fixed" narrow.
//
// The grid fills its parent, and scrolls only when stacked; each region is a
// column that may shrink to zero, so its content must fit or scroll inside itself.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { observeSize } from "../../internal/dom/observeSize";
import "./RegionGrid.css";

/** How the grid is arranged at its current width. */
export type RegionArrangement = "narrow" | "medium" | "wide";

/** How the regions divide the grid: `side` and `aside` at fixed widths, or
 *  every region at a share of the width. */
export type RegionSplit = "fixed" | "shares";

export interface RegionGridProps {
  /** The working column (tabs and their panel). */
  side: JSX.Element;
  /** The main region; it always takes the remaining width. */
  main: JSX.Element;
  /** The summary region (a gauge and its tiles); omit for a two-region page. */
  aside?: JSX.Element;
  /** The grid's own width (px) from which it is wide. Presentational: curried. */
  wideAt?: number;
  /** The grid's own width (px) from which it is medium. Presentational: curried. */
  mediumAt?: number;
  /** The grid's own width (px) under which a narrow grid with an aside puts its
   *  regions in one column (split "fixed" only). Presentational: curried. */
  stackAt?: number;
  /** How the regions divide the grid (default "fixed"). Presentational: curried. */
  split?: RegionSplit;
  /** Called when the arrangement changes (a page may show it or adapt to it). */
  onArrangement?: (arrangement: RegionArrangement) => void;
}

/** The arrangement for a width. Pure, so a test can read it without a DOM. */
export const arrangementAt = (
  width: number,
  mediumAt: number,
  wideAt: number,
): RegionArrangement =>
  width >= wideAt ? "wide" : width >= mediumAt ? "medium" : "narrow";

/** Under this width, 3/5 of the row is less than the 340px that `side` needs. */
const STACK_AT = 575;

export const RegionGrid: Component<RegionGridProps> = (raw) => {
  const props = mergeProps(
    { wideAt: 1400, mediumAt: 900, stackAt: STACK_AT, split: "fixed" as const },
    raw,
  );
  const [arrangement, setArrangement] = createSignal<RegionArrangement>("wide");
  const [slim, setSlim] = createSignal(false);
  const stacked = () =>
    slim() && props.split === "fixed" && props.aside !== undefined;
  const ref = (el: HTMLDivElement) => {
    onCleanup(
      observeSize(el, ({ width }) => {
        setSlim(width < props.stackAt);
        const next = arrangementAt(width, props.mediumAt, props.wideAt);
        if (next !== arrangement()) {
          setArrangement(next);
          props.onArrangement?.(next);
        }
      }),
    );
  };
  return (
    <div
      ref={ownedRef(ref)}
      class="sui-region-grid"
      data-region-grid=""
      data-arrangement={attrValue(arrangement())}
      data-split={attrValue(props.split)}
      data-stacked={attrValue(stacked() ? "" : undefined)}
      data-aside={attrValue(props.aside === undefined ? "none" : "some")}
    >
      <div class="sui-region-grid__cell" data-region="side">
        {props.side}
      </div>
      <div class="sui-region-grid__cell" data-region="main">
        {props.main}
      </div>
      <Show when={props.aside !== undefined}>
        <div class="sui-region-grid__cell" data-region="aside">
          {props.aside}
        </div>
      </Show>
    </div>
  );
};

/** Props locked at variant-definition time. */
export type RegionGridOverrides = Pick<
  RegionGridProps,
  "wideAt" | "mediumAt" | "stackAt" | "split"
>;
/** Props left to the consumers of a curried RegionGrid variant. */
export type RegionGridDataProps = Omit<
  RegionGridProps,
  keyof RegionGridOverrides
>;

export function createRegionGrid(
  defaults: Partial<RegionGridOverrides>,
): Component<RegionGridDataProps> {
  return (props) => <RegionGrid {...mergeProps(defaults, props)} />;
}

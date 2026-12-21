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
// Column widths (side 340–410px, aside 220–250px) live in RegionGrid.css.
// `main` always takes the remaining width. `side` is the working column,
// `aside` a short summary. With no `aside`, the grid has two regions and the
// side column takes the full height in every arrangement but narrow.
//
// The grid fills its parent and never scrolls; each region is a column that
// may shrink to zero, so its content must fit or scroll inside itself.
// ============================================
import {
  type Component,
  type JSX,
  Show,
  createSignal,
  mergeProps,
  onCleanup,
} from "solid-js";
import { observeSize } from "../../internal/dom/observeSize";
import "./RegionGrid.css";

/** How the grid is arranged at its current width. */
export type RegionArrangement = "narrow" | "medium" | "wide";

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

export const RegionGrid: Component<RegionGridProps> = (raw) => {
  const props = mergeProps({ wideAt: 1400, mediumAt: 900 }, raw);
  const [arrangement, setArrangement] = createSignal<RegionArrangement>("wide");
  const ref = (el: HTMLDivElement) => {
    onCleanup(
      observeSize(el, ({ width }) => {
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
      ref={ref}
      class="sui-region-grid"
      data-region-grid=""
      data-arrangement={arrangement()}
      data-aside={props.aside === undefined ? "none" : "some"}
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
export type RegionGridOverrides = Pick<RegionGridProps, "wideAt" | "mediumAt">;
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

// ============================================
// BoardGrid — Atomic (Depth 1)
// Tags: does:layout, role:container, shows:chart
// Owns BoardGrid.css; no component imports.
//
// A one-page board of three regions that rearranges at 1600px wide:
//
//   under 1600px                       from 1600px
//   ┌──────────┬───────────────┐       ┌────────┬───────────────┬──────┐
//   │ rail     │               │       │        │               │      │
//   ├──────────┤    charts     │       │  side  │    charts     │ rail │
//   │ side     │               │       │        │               │      │
//   └──────────┴───────────────┘       └────────┴───────────────┴──────┘
//
// `charts` always takes the remaining width and the full height, so a chart
// pair inside it keeps one width at every size. `rail` is a short summary
// (a gauge and its tiles): beside the charts' top when narrow, full height on
// the right when wide. `side` is the working column (tabs and their panel):
// under the rail when narrow, full height on the left when wide.
//
// The grid fills its parent and never scrolls; each region is a column that
// may shrink to zero, so its content must fit or scroll inside itself.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import "./BoardGrid.css";

export interface BoardGridProps {
  /** The working column: tabs over their panel. */
  side: JSX.Element;
  /** The main region: the charts. */
  charts: JSX.Element;
  /** The summary region: a gauge and its tiles. */
  rail: JSX.Element;
}

export const BoardGrid: Component<BoardGridProps> = (props) => (
  <div class="sui-board-grid" data-board-grid="">
    <div class="sui-board-grid__cell sui-board-grid__cell--side" data-board-region="side">
      {props.side}
    </div>
    <div class="sui-board-grid__cell sui-board-grid__cell--charts" data-board-region="charts">
      {props.charts}
    </div>
    <div class="sui-board-grid__cell sui-board-grid__cell--rail" data-board-region="rail">
      {props.rail}
    </div>
  </div>
);

/** Props that are visual/static overrides — locked at variant-definition time. */
export type BoardGridOverrides = Pick<BoardGridProps, never>;

/** Props that remain available to consumers of a curried BoardGrid variant. */
export type BoardGridDataProps = Omit<BoardGridProps, keyof BoardGridOverrides>;

export function createBoardGrid(
  defaults: Partial<BoardGridOverrides>,
): Component<BoardGridDataProps> {
  return (props) => <BoardGrid {...mergeProps(defaults, props)} />;
}

/** The scenario page's board: side (tabs + Changes), charts, rail (the slope). */
export const ScenarioBoardGrid: Component<BoardGridDataProps> = createBoardGrid({});

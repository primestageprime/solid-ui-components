// ============================================
// MonthFitGrid — Layout (Depth 1)
// Tags: shows:calendar, shows:grid, does:layout, role:container
// Owns MonthFitGrid.css; no component imports.
//
// THREE MONTH COLUMNS WHOSE DAY SQUARES FIT THE WIDTH. The outer box is a
// size container (`container-type: inline-size`); the inner grid lays its
// children (month tiles) in three columns one square month wide, centred, and sets
// `--sui-month-day-size` from the container's width:
//
//   clamp(5px, (100cqi - 40px) / 21 - 1px, 50px)
//
// 21 = three months of seven days. A `MonthHeatGrid` child reads that
// variable, so every month's squares grow and shrink with the box and the
// three columns always fit. The size is CSS only: no measuring, no resize
// listener. Height is not fitted (a long run of months scrolls).
//
// The container sits on the OUTER element because `cqi` resolves against the
// nearest ancestor container, never the element that declares it.
//
// Not `Grid`: Grid's columns are fluid fractions of the width; these are
// fixed-size calendars whose cell size is derived from the width.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./MonthFitGrid.css";

export interface MonthFitGridProps {
  /** The month tiles, three to a row. */
  readonly children?: JSX.Element;
  /** Accessible name for the group of months, e.g. "2026". */
  readonly label?: string;
}

/** Visual overrides: none yet (three columns is the shape). */
export type MonthFitGridOverrides = Record<string, never>;

export const MonthFitGrid: Component<MonthFitGridProps> = (props) => (
  <div class="sui-month-fit-grid">
    {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would add form semantics to a layout of calendars; a labelled group is the WAI-ARIA shape, as MonthDayGrid */}
    <div class="sui-month-fit-grid__grid" role="group" aria-label={attrValue(props.label)}>
      {props.children}
    </div>
  </div>
);

/** Props that remain available to consumers of a curried MonthFitGrid variant. */
export type MonthFitGridDataProps = MonthFitGridProps;

export function createMonthFitGrid(
  defaults: Partial<MonthFitGridOverrides> = {},
): Component<MonthFitGridDataProps> {
  return (props) => <MonthFitGrid {...mergeProps(defaults, props)} />;
}

// ============================================
// MonthFitGrid Curried Variants — Depth 1 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import { createMonthFitGrid, type MonthFitGridDataProps } from "./MonthFitGrid";

/** Three month columns whose day squares (`MonthHeatGrid`) fit the width. */
export const MonthFitGrid: Component<MonthFitGridDataProps> =
  createMonthFitGrid();

// ============================================
// MonthHeatCalendar Curried Variants — Depth 2 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import {
  createMonthHeatCalendar,
  type MonthHeatCalendarDataProps,
} from "./MonthHeatCalendar";

/** Months as heat calendars, three to a row, squares fitted to the width, year rows when they span years. */
export const MonthHeatCalendar: Component<MonthHeatCalendarDataProps> =
  createMonthHeatCalendar();

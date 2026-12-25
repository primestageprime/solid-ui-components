// Base (MonthHeatCalendar) is intentionally NOT exported — use the curried variants ONLY.
export { createMonthHeatCalendar } from "./MonthHeatCalendar";
export type {
  MonthHeatCalendarDataProps,
  MonthHeatCalendarOverrides,
} from "./MonthHeatCalendar";
export { heatCalendarTable, monthsByYear, shortMonth } from "./monthsByYear";
export type { HeatMonth, HeatYear } from "./monthsByYear";
export * from "./variants";

// ============================================
// DayOfWeekPicker curried variants — Depth 1 (zero CSS)
// ============================================
import { createDayOfWeekPicker } from "./DayOfWeekPicker";

/** The seven days in 2rem cells, the size of CompactDayOfMonthPicker. */
export const CompactDayOfWeekPicker = createDayOfWeekPicker({
  style: { "--dom-cell-size": "2rem" },
});

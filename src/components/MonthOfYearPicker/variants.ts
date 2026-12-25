// ============================================
// MonthOfYearPicker curried variants — Depth 1 (zero CSS)
// ============================================
import { createMonthOfYearPicker } from "./MonthOfYearPicker";

/** The twelve months in 2.6rem cells, to sit beside CompactDayOfMonthPicker. */
export const CompactMonthOfYearPicker = createMonthOfYearPicker({
  style: { "--moy-cell-size": "2.6rem" },
});

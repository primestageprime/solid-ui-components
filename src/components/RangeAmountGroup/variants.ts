// ============================================
// RangeAmountGroup curried variants — Depth 1 (zero CSS)
// The width under which each item takes its own line, baked in once.
// ============================================
import { createRangeAmountGroup } from "./RangeAmountGroup";

/** A name and one amount: side by side from 26rem. */
export const NameAmountGroup = createRangeAmountGroup({
  style: { "--rag-break": "26rem" },
});

/** Date pickers, such as a month and a day: side by side from 34rem. */
export const SchedulePickerGroup = createRangeAmountGroup({
  style: { "--rag-break": "34rem" },
});

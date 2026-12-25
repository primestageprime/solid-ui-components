// ============================================
// Table Curried Variants — Depth 1 (zero CSS)
// Pre-configured BaseTable via createBaseTable() factory.
// ============================================
import { createBaseTable } from "./BaseTable";

// Compact scrollable table — dense rows, sticky header, scroll container
export const CompactTable = createBaseTable({
  compact: true,
  stickyHeader: true,
  maxHeight: "300px",
});

// Dense table — compact rows at the table's full height. CompactTable caps the
// height at 300px and scrolls, which cuts a printed report.
export const DenseTable = createBaseTable({ compact: true });

// Dense table whose first column is a NAME.
export const DenseLabelTable = createBaseTable({
  compact: true,
  firstColumn: "label",
});

// Compact table whose first column is a NAME (a member, a product): same as
// CompactTable, but the first column keeps the body font instead of the
// monospace row-index look.
export const CompactLabelTable = createBaseTable({
  compact: true,
  stickyHeader: true,
  maxHeight: "300px",
  firstColumn: "label",
});

// Striped interactive table — alternating rows with hover highlight
export const StripedTable = createBaseTable({ striped: true, hoverable: true });

// Striped table whose first column is a NAME.
export const StripedLabelTable = createBaseTable({
  striped: true,
  hoverable: true,
  firstColumn: "label",
});

// Sticky table — header pinned at top with scroll container
export const StickyTable = createBaseTable({
  stickyHeader: true,
  maxHeight: "400px",
});

// Full-featured data table — all display enhancements enabled
export const DataTable = createBaseTable({
  striped: true,
  hoverable: true,
  stickyHeader: true,
  fill: true,
});

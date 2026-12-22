// ============================================
// Text Curried Variants — money figures (Depth 1, zero CSS).
// Bold tabular figures for a balance page, split out of `variants.ts` (over
// 500 lines). `tone` stays live on each: the sign of the figure is data.
// ============================================
import { createText } from "./Text";
import { withStyle } from "./withStyle";

const TABULAR = { "font-variant-numeric": "tabular-nums" } as const;

/** The page's headline figure: 40px bold tabular (net worth). */
export const HeadlineFigure = createText({
  variant: "value",
  as: "div",
  style: { ...TABULAR, "font-size": "2.5rem", "font-weight": "700", "line-height": "1.1" },
});

/** A card's figure: 24px bold tabular (an account balance). Pass
 *  `tone="danger"` when the balance is below zero. */
export const BalanceFigure = createText({
  variant: "value",
  as: "div",
  style: { ...TABULAR, "font-size": "1.5rem", "font-weight": "700" },
});

/** The figure at the end of a row: 14px semibold tabular on one line
 *  (`AccountRow`). Pass `tone="danger"` when it is below zero. */
export const RowFigure = createText({
  variant: "label",
  as: "span",
  style: { ...TABULAR, "font-size": "0.875rem", "white-space": "nowrap" },
});

/** A change line under a figure: 14px semibold, coloured by `tone`
 *  ("▲ $1,234.00 (+2.1%) in the last 90 days"). */
export const ChangeLine = createText({
  variant: "label",
  as: "div",
  style: { "font-size": "0.875rem" },
});

/** A money value in a row: body size, primary colour, tabular, one line. */
export const TabularBody = createText({
  variant: "body",
  style: { ...TABULAR, color: "var(--sui-text-primary)", "white-space": "nowrap" },
});

const ROW_FIGURE = /* @__PURE__ */ withStyle(TABULAR, {
  color: "var(--sui-text-primary)",
  "font-family": "var(--sui-font-mono, ui-monospace, monospace)",
  "font-size": "14px",
  "font-weight": "700",
  "line-height": "18px",
  "white-space": "nowrap",
} as const);

/** A figure in a two-line payroll row: the head count, and an amount nobody
 *  can type. The same 14px bold figure as `SliderField size="total"`, the
 *  amount beside it. */
export const RowFigureText = createText({ variant: "value", as: "span", style: ROW_FIGURE });

/** `RowFigureText` for a figure that differs from its saved one: a 2px line
 *  under it. The line takes no room, so the row does not move. */
export const ChangedRowFigureText = createText({
  variant: "value",
  as: "span",
  style: /* @__PURE__ */ withStyle(ROW_FIGURE, {
    "text-decoration": "underline",
    "text-decoration-thickness": "2px",
    "text-underline-offset": "3px",
  } as const),
});

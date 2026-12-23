// CashflowChartCard curried variants — Depth 3 (zero CSS)
import type { Component } from "solid-js";
import {
  type CashflowChartCardDataProps,
  createCashflowChartCard,
} from "./CashflowChartCard";

/** The cash flow chart card: filmstrip days of 56px, wide enough for their
 *  amounts, gridlines, and the hover crosshair (Thorcasting's Timeline). */
export const CashflowChartCard: Component<CashflowChartCardDataProps> =
  createCashflowChartCard({
    title: "Cash flow",
    cellWidth: 56,
    showGridlines: true,
    scrub: true,
    hover: true,
  });

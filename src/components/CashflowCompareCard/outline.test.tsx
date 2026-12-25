import { render } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard, type ComparedLines } from "./index";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-04T00:00:00Z"),
);
const lineOf = (id: string, cents: number) => ({
  id,
  name: id,
  balancesCents: DAYS.map(() => cents),
});

/** Each edge and each selected line, in paint order. */
const paintOrder = (shown: ComparedLines): readonly string[] =>
  [
    ...render(() => (
      <CashflowCompareCard days={DAYS} shown={shown} />
    )).container.querySelectorAll(
      ".sui-cashflow-scrub-chart__outline, .sui-cashflow-scrub-chart__line",
    ),
  ].map(
    (el) =>
      `${el.getAttribute("data-tone")} ${
        el.classList.contains("sui-cashflow-scrub-chart__outline")
          ? "edge"
          : "line"
      }`,
  );

it("paints the dashed line's edge under the solid line, so it never cuts it", () => {
  expect(
    paintOrder({
      kind: "pair",
      primary: lineOf("a", 5_000),
      secondary: lineOf("b", 5_100),
    }),
  ).toEqual(["context edge", "focus edge", "focus line", "context line"]);
});

it("keeps each solid line's edge under its own line, so crossings read", () => {
  expect(
    paintOrder({
      kind: "many",
      lines: [lineOf("a", 1_000), lineOf("b", 2_000), lineOf("c", 3_000)],
      others: [],
    }),
  ).toEqual(["focus edge", "focus line", "focus edge", "focus line", "focus edge", "focus line"]);
});

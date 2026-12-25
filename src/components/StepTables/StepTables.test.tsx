import { cleanup, render } from "@solidjs/testing-library";
import type { Component } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { observeSize } from "../../internal/dom/observeSize";
import {
  PairedTables,
  type PairedTablesProps,
  StepTables,
  WidePairedTables,
} from "./index";

vi.mock("../../internal/dom/observeSize", () => ({
  observeSize: vi.fn(() => () => {}),
}));
afterEach(cleanup);

const at = (width: number) =>
  vi.mocked(observeSize).mockImplementation((_el, onSize) => {
    onSize({ width, height: 400 });
    return () => {};
  });
const SIDES = [
  { side: "out", title: "Expenses", empty: "No expenses" },
  { side: "in", title: "Revenue", empty: "No revenue" },
] as const;
type Tables = Component<PairedTablesProps<string, "out" | "in">>;
const Narrow: Tables = (props) => <PairedTables {...props} />;
const Wide: Tables = (props) => <WidePairedTables {...props} />;
const words = (Tables: Tables, rows: readonly string[]) =>
  render(() => (
    <Tables
      rows={rows}
      sides={SIDES}
      sideOf={(r) => (r.startsWith("+") ? "in" : "out")}
      table={(of, together) => (
        <i>{`[${of().join()}${together ? " both" : ""}]`}</i>
      )}
    />
  )).container.textContent;

it("puts the note, the hint and the warning over the tables", () => {
  const { container } = render(() => (
    <StepTables note="note " hint="hint " warning="warning ">
      tables
    </StepTables>
  ));
  expect(container.textContent).toBe("note hint warning tables");
});

it("shows only the empty line when there is nothing to answer", () => {
  const { container } = render(() => (
    <StepTables empty="Nothing here." note="note">
      tables
    </StepTables>
  ));
  expect(container.textContent).toBe("Nothing here.");
});

it("draws one table for both sides until there is room for two", () => {
  at(1099);
  expect(words(Narrow, ["rent", "+sale"])).toBe("[rent,+sale both]");
  at(1100);
  expect(words(Narrow, ["rent", "+sale"])).toBe("Expenses[rent]Revenue[+sale]");
  expect(words(Wide, ["rent", "+sale"])).toBe("[rent,+sale both]");
  at(1600);
  expect(words(Wide, ["rent", "+sale"])).toBe("Expenses[rent]Revenue[+sale]");
});

it("says so when one side has no row", () => {
  at(1200);
  expect(words(Narrow, ["rent"])).toBe("Expenses[rent]RevenueNo revenue");
});

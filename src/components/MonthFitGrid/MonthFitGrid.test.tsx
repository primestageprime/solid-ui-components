import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { MonthFitGrid, createMonthFitGrid } from ".";

describe("MonthFitGrid", () => {
  it("wraps its tiles in a size container and an inner grid", () => {
    const { container } = render(() => (
      <MonthFitGrid>
        <span>Jan</span>
        <span>Feb</span>
      </MonthFitGrid>
    ));
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.className).toBe("sui-month-fit-grid");
    const grid = outer.firstElementChild as HTMLElement;
    expect(grid.className).toBe("sui-month-fit-grid__grid");
    expect(grid.textContent).toBe("JanFeb");
    expect(grid.getAttribute("role")).toBe("group");
  });

  it("names the grid as a group when labelled", () => {
    const { getByRole } = render(() => (
      <MonthFitGrid label="2026">x</MonthFitGrid>
    ));
    expect(getByRole("group").getAttribute("aria-label")).toBe("2026");
  });

  it("createMonthFitGrid produces a curried component", () => {
    const Curried = createMonthFitGrid();
    const { container } = render(() => <Curried>content</Curried>);
    expect(container.textContent).toBe("content");
  });
});

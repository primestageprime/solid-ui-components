import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import {
  MonthHeatCalendar,
  createMonthHeatCalendar,
  heatCalendarTable,
  monthsByYear,
} from ".";

const months = [
  { month: "2025-11", days: { "2025-11-03": { fill: 1 } } },
  { month: "2025-12", caption: "Dec · 4 / 9" },
  { month: "2026-01", dimmed: true },
];

describe("monthsByYear", () => {
  it("splits months into consecutive year runs, in order", () => {
    expect(monthsByYear(months).map((y) => [y.year, y.months.length])).toEqual([
      ["2025", 2],
      ["2026", 1],
    ]);
    expect(monthsByYear([])).toEqual([]);
  });

  it("prints a headless table", () => {
    expect(heatCalendarTable(months)).toBe(
      "2025  Nov  Dec · 4 / 9\n2026  Jan(dim)",
    );
  });
});

describe("MonthHeatCalendar", () => {
  it("draws one fit grid per year, a year head when spanning years, a heat month per tile", () => {
    const { container, getAllByRole } = render(() => (
      <MonthHeatCalendar months={months} />
    ));
    expect(container.querySelectorAll(".sui-month-fit-grid")).toHaveLength(2);
    expect(
      container.querySelectorAll(".sui-month-day-grid--square"),
    ).toHaveLength(3);
    expect(container.textContent).toContain("2025");
    expect(container.textContent).toContain("Dec · 4 / 9");
    const groups = getAllByRole("group").map((g) =>
      g.getAttribute("aria-label"),
    );
    expect(groups).toContain("November 2025");
    expect(groups).toContain("2026");
    expect(
      container.querySelector(
        '[data-day="2025-11-03"] .sui-month-day-grid__fill',
      ),
    ).not.toBeNull();
    expect(
      container.querySelectorAll(".sui-month-day-grid--dimmed"),
    ).toHaveLength(1);
  });

  it("has no year heads inside one year, and passes day clicks through", () => {
    const onDayClick = vi.fn();
    const { container } = render(() => (
      <MonthHeatCalendar
        months={[{ month: "2026-03" }]}
        onDayClick={onDayClick}
      />
    ));
    expect(container.textContent?.startsWith("Mar")).toBe(true);
    fireEvent.click(
      container.querySelector('[data-day="2026-03-04"]') as HTMLElement,
    );
    expect(onDayClick).toHaveBeenCalledWith("2026-03-04");
  });

  it("createMonthHeatCalendar produces a curried component", () => {
    const Curried = createMonthHeatCalendar();
    const { container } = render(() => (
      <Curried months={[{ month: "2026-02" }]} />
    ));
    expect(container.querySelectorAll("[data-day]")).toHaveLength(28);
  });
});

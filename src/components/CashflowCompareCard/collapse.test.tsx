import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dailyCells } from "../DateAxis";
import { HEIGHT_REVEAL_MS } from "../HeightReveal";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ForecastLine } from "./comparedLines";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const LINE = {
  id: "a",
  name: "Plan A",
  // The last day has no balance, so the summary reads the day before it.
  balancesCents: DAYS.map((_, i) =>
    i === DAYS.length - 1 ? null : 1_000_000 * (i + 1),
  ),
};

const mount = (start: boolean) => {
  const [collapsed, setCollapsed] = createSignal(start);
  const onChange = vi.fn(setCollapsed);
  const { container } = render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={{ kind: "one", line: LINE, others: [] }}
      collapse={{ collapsed: collapsed(), onChange }}
    />
  ));
  const button = (name: string) =>
    container.querySelector<HTMLElement>(`button[aria-label="${name}"]`);
  return {
    onChange,
    button,
    press: (name: string) => {
      const found = button(name);
      if (!found) throw new Error(`no button ${name}`);
      fireEvent.click(found);
      vi.advanceTimersByTime(HEIGHT_REVEAL_MS);
    },
    chart: () => container.querySelector(".sui-scrub-chart__frame"),
    summary: () => container.querySelector("[data-chart-summary]")?.textContent,
    box: () => container.querySelector<HTMLElement>(".sui-fullscreen-box"),
  };
};

describe("CashflowCompareCard collapse", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("folds to the header with the last balance and the dates, and opens again", () => {
    const card = mount(false);
    expect(card.chart()).toBeTruthy();
    expect(card.summary()).toBeUndefined();
    card.press("Collapse chart");
    expect(card.onChange).toHaveBeenLastCalledWith(true);
    expect(card.chart()).toBeNull();
    expect(card.summary()).toBe("$90,000 · May 1 – May 10");
    expect(card.box()?.style.height).toBe("auto");
    card.press("Expand chart");
    expect(card.chart()).toBeTruthy();
    expect(card.box()?.style.height).toBe("");
  });

  it("gives a pair's solid line, which the title names first", () => {
    const summaryOf = (secondary: ForecastLine) =>
      render(() => (
        <CashflowCompareCard
          days={DAYS}
          shown={{ kind: "pair", primary: LINE, secondary }}
          collapse={{ collapsed: true, onChange: () => {} }}
        />
      )).container.querySelector("[data-chart-summary]")?.textContent;
    const solid = { id: "b", name: "Plan B", balancesCents: [700_000, 800_000] };
    expect(summaryOf(solid)).toBe("$8,000 · May 1 – May 10");
    // The other line does not stand in for one that has no balance yet.
    expect(summaryOf({ ...solid, balancesCents: [] })).toBeUndefined();
  });

  it("opens for full screen, and leaves full screen on a collapse", () => {
    const card = mount(true);
    expect(card.chart()).toBeNull();
    card.press("Full screen");
    expect(card.onChange).toHaveBeenLastCalledWith(false);
    expect(card.chart()).toBeTruthy();
    card.press("Collapse chart");
    expect(card.box()?.getAttribute("data-fullscreen")).toBe("false");
    expect(card.chart()).toBeNull();
  });

  it("has no chevron without the prop", () => {
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "one", line: LINE, others: [] }}
      />
    ));
    expect(container.querySelector('[aria-label="Collapse chart"]')).toBeNull();
  });
});

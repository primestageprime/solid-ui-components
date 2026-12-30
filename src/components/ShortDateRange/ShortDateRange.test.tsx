import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { IsoDateRange, ShortDateRange } from "./ShortDateRange";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);

describe("ShortDateRange", () => {
  it("shows the short text and gives a screen reader the full dates", () => {
    render(() => (
      <ShortDateRange start={day("2027-07-01")} end={day("2028-06-30")} />
    ));
    expect(
      screen.getByText("Jul ’27 – Jun ’28").getAttribute("aria-hidden"),
    ).toBe("true");
    const spoken = screen.getByText("July 1, 2027 to June 30, 2028");
    expect(spoken.classList.contains("sui-sr-only")).toBe(true);
  });

  it("stays on one line and follows its data", () => {
    const [end, setEnd] = createSignal(day("2027-12-31"));
    const { container } = render(() => (
      <ShortDateRange start={day("2027-01-01")} end={end()} />
    ));
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.whiteSpace).toBe("nowrap");
    screen.getByText("Jan–Dec 2027");
    setEnd(day("2027-04-01"));
    screen.getByText("Jan 1 – Apr 1 ’27");
  });
});

describe("IsoDateRange", () => {
  it.each([
    ["2026-12-22", "2027-12-21", "2026-12-22 – 2027-12-21"],
    ["2027-12-21", "2026-12-22", "2026-12-22 – 2027-12-21"],
    ["2026-12-22", "2026-12-22", "2026-12-22"],
  ])("writes %s to %s as %s", (start, end, text) => {
    render(() => <IsoDateRange start={day(start)} end={day(end)} />);
    expect(
      screen.getAllByText(text)[0].getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("reads — for an invalid day, and says the full dates", () => {
    render(() => <IsoDateRange start={new Date("no")} end={day("2027-01-01")} />);
    expect(screen.getAllByText("—")).toHaveLength(2);
    render(() => <IsoDateRange start={day("2026-12-22")} end={day("2027-12-21")} />);
    screen.getByText("December 22, 2026 to December 21, 2027");
  });
});

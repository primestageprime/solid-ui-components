import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BurndownChart } from "../BurndownChart";
import { createPlotLock } from "../Chart";
import { FramedCashflowScrubChart } from "../CashflowScrubChart";
import { TimeDirectionDefault } from "./TimeDirectionDefault";

const BARS = [
  { label: "Mon", planned_complete: 1, planned_incomplete: 2, unplanned_complete: 0, unplanned_incomplete: 0 },
];
const turned = (el: HTMLElement) => el.querySelectorAll(".sui-chart--down, .sui-scrub-chart--down").length;

describe("TimeDirectionDefault", () => {
  beforeEach(() =>
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("max-width"),
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the charts inside it left to right on a phone, a shared lock included", () => {
    const charts = () => [
      <BurndownChart bars={BARS} />,
      <FramedCashflowScrubChart plotLock={createPlotLock()} cells={[]} />,
    ];
    expect(turned(render(charts).container)).toBe(2);
    const { container } = render(() => (
      <TimeDirectionDefault direction="right">{charts()}</TimeDirectionDefault>
    ));
    expect(turned(container)).toBe(0);
  });

  it("gives way to a chart's own ask and to a nearer default, and follows a change", () => {
    const [direction, setDirection] = createSignal<"right" | "down">("right");
    const { container } = render(() => (
      <TimeDirectionDefault direction={direction()}>
        <BurndownChart bars={BARS} />
        <BurndownChart bars={BARS} direction="down" />
        <TimeDirectionDefault direction="down">
          <BurndownChart bars={BARS} />
        </TimeDirectionDefault>
      </TimeDirectionDefault>
    ));
    expect(turned(container)).toBe(2);
    setDirection("down");
    expect(turned(container)).toBe(3);
  });
});

import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TrendFigureRow } from "./TrendFigureRow";

const line = (el: HTMLElement) => el.querySelector(".sui-trend-sparkline");

describe("TrendFigureRow", () => {
  it("shows the name, the line in its trend and the figure", () => {
    const { container } = render(() => (
      <TrendFigureRow name="Loader" values={[600, 1400]} trend="down" figure="$1,400.00 a use" absent="Idle" hint="Why" />
    ));
    expect(container.textContent).toBe("Loader$1,400.00 a use");
    expect(line(container)?.className).toContain("sui-trend-sparkline--down");
    expect(container.querySelector("[title='Why']")?.textContent).toBe("$1,400.00 a use");
  });
  it("draws no line for one value", () => {
    const { container } = render(() => <TrendFigureRow name="Loader" values={[600]} figure="$600.00" />);
    expect(line(container)).toBeNull();
  });
  it("says the quiet word when there is no figure, whatever the values", () => {
    const { container } = render(() => <TrendFigureRow name="Trailer" values={[1, 2]} absent="Idle" hint="No job" />);
    expect(container.textContent).toBe("TrailerIdle");
    expect(line(container)).toBeNull();
    expect(container.querySelector("[title='No job']")?.textContent).toBe("Idle");
  });
});

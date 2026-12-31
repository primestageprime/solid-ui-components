import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { Chart } from "./Chart";
import { DOWN_TIME_GUTTER_PX } from "./orientation";
import { ScreenLayer } from "./ScreenLayer";

const draw = (direction: TimeDirection) =>
  render(() => (
    <Chart
      width={200}
      height={480}
      direction={direction}
      margin={{ top: 40, right: 0, bottom: DOWN_TIME_GUTTER_PX, left: 0 }}
      xDomain={[0, 10]}
      yDomain={[0, 1]}
    >
      <ScreenLayer>
        <text>label</text>
      </ScreenLayer>
    </Chart>
  ));

afterEach(cleanup);

describe("ScreenLayer", () => {
  it("undoes the plot's turn when time runs down, so text stays upright", () => {
    const layer = draw("down").getByText("label").parentElement;
    expect(layer?.getAttribute("class")).toBe("sui-chart__screen");
    // The values run across: 200 wide, less 40 and the time gutter's 60.
    expect(layer?.getAttribute("transform")).toBe(
      "translate(0, 100) rotate(-90)",
    );
  });

  it("adds no group when time runs right", () => {
    const { container, getByText } = draw("right");
    expect(getByText("label")).toBeTruthy();
    expect(container.querySelector(".sui-chart__screen")).toBeNull();
  });
});

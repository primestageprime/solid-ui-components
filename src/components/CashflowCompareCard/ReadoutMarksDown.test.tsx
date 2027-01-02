import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { ReadoutMarksDown } from "./ReadoutMarksDown";

afterEach(cleanup);

describe("ReadoutMarksDown", () => {
  it("draws a day's span level, across the values", () => {
    const { container } = render(() => (
      <ReadoutMarksDown
        breadth={300}
        plot={{ left: 50, right: 400, top: 0, bottom: 240, frameRight: 480 }}
        readout={{
          spans: [
            {
              x: 100,
              top: 40,
              bottom: 200,
              side: "right",
              labels: [{ at: "middle", before: "", amount: "$5", after: " apart", terse: "" }],
            },
          ],
          dots: [{ x: 100, y: 40 }],
          levels: [],
          drop: null,
          amount: null,
          day: null,
        }}
      />
    ));
    const span = container.querySelector(".sui-readout__span");
    expect([span?.getAttribute("x1"), span?.getAttribute("x2"), span?.getAttribute("y1")]).toEqual(["100", "260", "100"]);
    expect(container.querySelector(".sui-readout__dot")?.getAttribute("cx")).toBe("260");
    expect(container.textContent).toContain("$5 apart");
  });
});

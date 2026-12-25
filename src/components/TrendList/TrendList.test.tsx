import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { TrendList } from "./index";

afterEach(cleanup);

it("draws a line for each scenario that has the thing, and says so for one that does not", () => {
  const { container } = render(() => (
    <TrendList
      title="This config, per scenario"
      absent="not in this scenario"
      yDomain={[-30, 0]}
      rows={[
        { id: "a", baseline: true, values: [-10, -20], figure: "-$20" },
        { id: "b", name: "Lean", values: [-10, -30], total: "-$30 this year" },
        { id: "c", name: "Bold", values: [] },
      ]}
    />
  ));
  expect(container.textContent).toBe(
    "This config, per scenario-$20Lean-$30 this yearBoldnot in this scenario",
  );
  expect(container.querySelectorAll("svg")).toHaveLength(2);
});

import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { PreviewGrid } from "./index";

afterEach(cleanup);

it("shows the headings, then each row", () => {
  const { container } = render(() => (
    <PreviewGrid
      columns={["Month", "Units"]}
      rows={[
        ["Jan", "3"],
        ["Feb", "4"],
      ]}
    />
  ));
  expect(container.textContent).toBe("MonthUnitsJan3Feb4");
});

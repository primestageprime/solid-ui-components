import { render } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { ChartReadoutLines } from "./Readout";

it("ChartReadoutLines writes the title, then a line for each entry", () => {
  const { container } = render(() => (
    <ChartReadoutLines title="2027-01" lines={[{ label: "Rent", value: "$1,200" }, { label: "Nothing else" }]} />
  ));
  const lines = [...(container.firstElementChild?.children ?? [])].map((el) => el.textContent);
  expect(lines).toEqual(["2027-01", "Rent: $1,200", "Nothing else"]);
});

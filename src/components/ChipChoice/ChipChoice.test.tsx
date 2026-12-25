import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { ChipChoice, ChipMultiChoice } from "./index";

afterEach(cleanup);
const options = [
  { id: "a", label: "Ann" },
  { id: "b", label: "Bob" },
  { id: "c", label: "Cy" },
];

it("marks the one picked chip and reports a press", () => {
  const onChange = vi.fn();
  const { getByText } = render(() => (
    <ChipChoice options={options} value="b" onChange={onChange} />
  ));
  const pressed = (label: string) =>
    getByText(label).closest("button")!.getAttribute("aria-pressed");
  expect(["Ann", "Bob", "Cy"].map(pressed)).toEqual(["false", "true", "false"]);
  fireEvent.click(getByText("Cy"));
  expect(onChange).toHaveBeenCalledWith("c");
});

it("a set keeps the order of the picks: off leaves a gap, on goes last", () => {
  const onChange = vi.fn();
  const { getByText } = render(() => (
    <ChipMultiChoice
      options={options}
      values={["c", "a"]}
      onChange={onChange}
    />
  ));
  fireEvent.click(getByText("Bob"));
  fireEvent.click(getByText("Cy"));
  expect(onChange.mock.calls).toEqual([[["c", "a", "b"]], [["a"]]]);
});

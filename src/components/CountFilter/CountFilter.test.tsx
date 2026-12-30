import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { expect, it } from "vitest";
import { CountFilter } from ".";

it("says each name with its count, and exactly one item is selected", () => {
  const items = [
    { key: "all", label: "All", count: 8, icon: "layers" as const },
    { key: "stax", label: "STAX", count: 3, icon: "anchor" as const },
    { key: "rth", label: "RTH", count: 0 },
  ];
  const [value, setValue] = createSignal("all");
  const { getByRole, getAllByRole } = render(() => (
    <CountFilter label="Project" items={items} value={value()} onChange={setValue} />
  ));
  const selected = () =>
    getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.getAttribute("aria-label"));
  expect(getByRole("group", { name: "Project" })).toBeTruthy();
  expect(selected()).toEqual(["All, 8"]);
  fireEvent.click(getByRole("button", { name: "STAX, 3" }));
  expect(selected()).toEqual(["STAX, 3"]);
  expect(getByRole("button", { name: "RTH, 0" }).querySelector("svg")).toBeNull();
});

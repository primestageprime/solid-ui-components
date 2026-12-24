import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { SortButton } from "./SortButton";

afterEach(cleanup);

describe("SortButton", () => {
  it.each([
    ["asc", "▲"],
    ["desc", "▼"],
    [null, "⇅"],
  ] as const)("shows %s as %s, and names itself by the label alone", (direction, mark) => {
    const { getByRole } = render(() => (
      <SortButton direction={direction}>Total</SortButton>
    ));
    const button = getByRole("button", { name: "Total" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.querySelector("[aria-hidden]")?.textContent).toBe(mark);
  });
});

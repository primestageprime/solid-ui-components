import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { SortButton } from "./SortButton";
import tableCss from "./Table.css?raw";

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

  it("stands in the cell's padding when the column is right-aligned: mark and gap take no width", () => {
    const rule = (selector: string) =>
      tableCss.split(`\n${selector} {`)[1]?.split("}")[0] ?? "";
    const button = ".hud-table__header-cell--align-right .hud-table__sort-button:last-child";
    const px = (text: string, property: string) =>
      Number(text.match(new RegExp(`${property}: (-?\\d+)px`))?.[1]);
    const width =
      px(rule(button), "gap") + px(rule(`${button} .hud-table__sort-indicator`), "width");
    expect(width).toBeGreaterThan(0);
    expect(px(rule(button), "margin-inline-end")).toBe(-width);
  });
});

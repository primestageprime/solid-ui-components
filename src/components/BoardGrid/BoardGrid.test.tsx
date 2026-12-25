import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { BoardGrid, ScenarioBoardGrid, createBoardGrid } from "./BoardGrid";

const regionText = (root: HTMLElement, region: string) =>
  root.querySelector(`[data-board-region="${region}"]`)?.textContent;

describe("BoardGrid", () => {
  it("puts each slot in its own region", () => {
    const { container } = render(() => (
      <BoardGrid side="tabs" charts="cash" rail="slope" />
    ));
    expect(regionText(container, "side")).toBe("tabs");
    expect(regionText(container, "charts")).toBe("cash");
    expect(regionText(container, "rail")).toBe("slope");
  });

  it("the curried variants render the same regions", () => {
    const Curried = createBoardGrid({});
    const { container } = render(() => (
      <>
        <Curried side="a" charts="b" rail="c" />
        <ScenarioBoardGrid side="a" charts="b" rail="c" />
      </>
    ));
    expect(container.querySelectorAll("[data-board-grid]")).toHaveLength(2);
  });
});

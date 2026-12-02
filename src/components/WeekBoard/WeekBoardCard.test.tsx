import { render } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { WeekBoardCard } from "./WeekBoardCard";

it("the ×, the tick and the title are neighbours, and only a planned card can be removed", () => {
  const mount = (state: "planned" | "met" | "slipped") =>
    render(() => (
      <WeekBoardCard
        card={{ id: "1", tag: "stax", title: "Charts", state }}
        where="Peter, Monday morning"
        tick="meet"
        onTick={vi.fn()}
        onRemove={vi.fn()}
        onPress={vi.fn()}
        selected={false}
      />
    )).container;
  const buttons = (root: HTMLElement) =>
    [...root.querySelectorAll("button")].map((b) => b.className.split("__")[1]);
  expect(buttons(mount("planned"))).toEqual(["tick", "main", "remove"]);
  expect(buttons(mount("met"))).toEqual(["tick", "main"]);
  const slipped = mount("slipped");
  expect(buttons(slipped)).toEqual(["tick", "main"]);
  expect(slipped.textContent).toBe("SlippedCharts");
  expect(slipped.querySelector("button button")).toBeNull();
});

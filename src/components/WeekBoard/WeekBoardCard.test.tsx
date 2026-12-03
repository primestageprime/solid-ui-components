import { render } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import type { BoardStatus } from "./boardCell";
import { WeekBoardCard } from "./WeekBoardCard";

it("the ×, the tick and the title are neighbours, and only a planned card can be removed", () => {
  const mount = (state: "planned" | "met" | "slipped") =>
    render(() => (
      <WeekBoardCard
        card={{ id: "1", tag: "stax", title: "Charts", state }}
        where="Peter, Monday morning"
        status={
          ({ planned: "progress", met: "done", slipped: "slipped" } as const)[
            state
          ]
        }
        tick={state === "met" ? "unmeet" : "meet"}
        onTick={vi.fn()}
        onRemove={vi.fn()}
        onPress={vi.fn()}
        selected={false}
      />
    )).container;
  const buttons = (root: HTMLElement) =>
    [...root.querySelectorAll("button")].map((b) =>
      b.className.split("__").pop(),
    );
  expect(buttons(mount("planned"))).toEqual(["tick", "main", "remove"]);
  expect(buttons(mount("met"))).toEqual(["tick", "main"]);
  const slipped = mount("slipped");
  expect(buttons(slipped)).toEqual(["tick", "main"]);
  expect(slipped.textContent).toBe("SlippedstaxCharts");
  expect(slipped.querySelector("button button")).toBeNull();
});

it("every state starts with its status, then the project, then the title, and says the status", () => {
  const mount = (status: BoardStatus, tick?: "meet") => {
    const state =
      status === "done" ? "met" : status === "slipped" ? "slipped" : "planned";
    return render(() => (
      <WeekBoardCard
        card={{ id: "1", tag: "stax", title: "Charts", state, icon: "anchor" }}
        where="Peter, Monday morning"
        status={status}
        tick={tick}
        onTick={vi.fn()}
        onPress={vi.fn()}
        selected={false}
      />
    )).container.firstElementChild as HTMLElement;
  };
  const WORDS = {
    slipped: "Slipped",
    done: "Done",
    planned: "Planned",
    progress: "In progress",
  } as const;
  for (const status of ["slipped", "done", "planned", "progress"] as const) {
    const card = mount(status);
    const first = card.firstElementChild as HTMLElement;
    expect([
      first.title,
      first.querySelector("[data-glyph]")?.getAttribute("data-glyph"),
    ]).toEqual([WORDS[status], status]);
    expect(
      [...card.querySelectorAll(".sui-week-board__words > *")].map(
        (e) => e.textContent,
      ),
    ).toEqual([WORDS[status], "stax", "Charts"]);
    expect(card.querySelector("button")?.getAttribute("aria-label")).toBe(
      `Peter, Monday morning: stax, Charts, ${WORDS[status].toLowerCase()}`,
    );
  }
  // Where it can be marked, the same icon is the button, with a tick to turn into.
  const button = mount("slipped", "meet").firstElementChild as HTMLElement;
  expect([button.tagName, button.title]).toEqual([
    "BUTTON",
    "Slipped · Mark done",
  ]);
  expect(
    [...button.querySelectorAll("[data-glyph]")].map((g) =>
      g.getAttribute("data-glyph"),
    ),
  ).toEqual(["slipped", "hint"]);
});

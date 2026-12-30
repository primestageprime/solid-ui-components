import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { DatedChoiceCards } from "./DatedChoiceCards";
import type {
  ChoiceStart,
  ChoiceTarget,
  DatedChoice,
  DatedChoiceCard,
  DatedChoiceCardsProps,
  DatedChoices,
} from "./types";

const choice = (
  id: string,
  name: string,
  more: Partial<DatedChoice> = {},
): DatedChoice => ({
  id,
  name,
  excludes: [],
  editable: true,
  ...more,
});
const on = (day: string): ChoiceStart => ({ kind: "day", day });
const ALEX: DatedChoiceCard = {
  id: "alex",
  name: "Alex",
  starts: [
    {
      start: on("2027-01-01"),
      choices: [
        choice("p150", "$150", { excludes: ["p160"] }),
        choice("p160", "$160"),
        choice("laptop", "New laptop"),
      ],
    },
    {
      start: { kind: "words", label: "Always" },
      choices: [choice("desk", "Own desk")],
    },
  ],
};
const OFFICE: DatedChoiceCard = {
  id: "office",
  name: "Office",
  starts: [
    {
      start: on("2027-02-01"),
      choices: [choice("close", "Close it", { excludes: ["desk"] })],
    },
  ],
};
const open = (...ids: string[]): ChoiceTarget => ({
  kind: "open",
  chosen: new Set(ids),
});

const draw = (first: Partial<DatedChoiceCardsProps> = {}) => {
  const [more, setMore] = createSignal(first);
  const calls = {
    onPress: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onDeleteAll: vi.fn(),
  };
  const { container } = render(() => (
    <DatedChoiceCards
      label="Options"
      hint="Press one to put it in"
      filter={{
        label: "Filter options",
        placeholder: "Filter",
        words: "",
        kinds: [],
        onWords: () => {},
        onPick: () => {},
      }}
      sort={{
        options: [{ id: "day", label: "Start day" }],
        picked: "day",
        onPick: () => {},
      }}
      empty={{ message: "No option matches the filter." }}
      topKey=""
      cards={[ALEX, OFFICE]}
      cardSize={4}
      target={open()}
      {...calls}
      {...more()}
    />
  ));
  return {
    container,
    calls,
    set: (next: Partial<DatedChoiceCardsProps>) =>
      setMore({ ...first, ...next }),
  };
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const names = () =>
  screen
    .queryAllByRole("button", { pressed: false })
    .concat(screen.queryAllByRole("button", { pressed: true }))
    .map((b) => b.getAttribute("aria-label")?.split(",")[0]);

describe("DatedChoiceCards", () => {
  it("only reports a press, and shows what the page says is in", () => {
    const { calls, set } = draw();
    const laptop = button("New laptop, 2027-01-01, Alex");
    expect(laptop.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(laptop);
    expect(laptop.getAttribute("aria-pressed")).toBe("false");
    set({ target: open("laptop") });
    // The same button, so the keyboard stays on it.
    expect(button("New laptop, 2027-01-01, Alex")).toBe(laptop);
    expect(laptop.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(laptop);
    expect(calls.onPress.mock.calls).toEqual([["laptop"], ["laptop"]]);
  });

  it("draws a circle for what excludes something, and a square for the rest", () => {
    const { container } = draw();
    const shapes = [...container.querySelectorAll(".sui-choice-mark")].map(
      (m) =>
        m.classList.contains("sui-choice-mark--circle") ? "circle" : "square",
    );
    // The last two exclude each other from one card to another.
    expect(shapes).toEqual(["circle", "circle", "square", "circle", "circle"]);
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(
      container.querySelectorAll("input[type=checkbox], button button"),
    ).toHaveLength(0);
  });

  it("says what a press would replace, also on another card", () => {
    draw({ target: open("p150", "desk") });
    button("$160, 2027-01-01, Alex. Replaces $150");
    button("Close it, 2027-02-01, Office. Replaces Own desk");
    button("$150, 2027-01-01, Alex");
  });

  it("takes no press while nothing is open, and still edits and deletes", () => {
    const { calls } = draw({
      target: { kind: "closed", hint: "Open a plan first" },
    });
    const laptop = button("New laptop, 2027-01-01, Alex");
    expect(laptop.getAttribute("aria-disabled")).toBe("true");
    expect(laptop.hasAttribute("aria-pressed")).toBe(false);
    fireEvent.click(laptop);
    expect(calls.onPress).not.toHaveBeenCalled();
    fireEvent.click(button("Edit New laptop, 2027-01-01, Alex"));
    expect(calls.onEdit).toHaveBeenCalledWith("laptop");
  });

  it("edits and deletes without a press on the line", () => {
    const { calls } = draw();
    fireEvent.click(button("Edit $150, 2027-01-01, Alex"));
    fireEvent.click(button("Delete $150, 2027-01-01, Alex"));
    fireEvent.click(button("Delete all 4 of Alex"));
    expect(calls.onEdit.mock.calls).toEqual([["p150"]]);
    expect(calls.onDelete.mock.calls).toEqual([["p150"]]);
    expect(calls.onDeleteAll.mock.calls).toEqual([["alex"]]);
    expect(calls.onPress).not.toHaveBeenCalled();
  });

  it("only deletes a choice that can't be edited", () => {
    const { calls } = draw({
      cards: [
        {
          ...OFFICE,
          starts: [
            {
              start: on("2027-02-01"),
              choices: [choice("a", "A", { editable: false })],
            },
          ],
        },
      ],
    });
    expect(screen.queryByRole("button", { name: /^Edit/ })).toBeNull();
    fireEvent.click(button("Delete A, 2027-02-01, Office"));
    expect(calls.onDelete).toHaveBeenCalledWith("a");
  });

  it("has no Delete all on a card with one choice", () => {
    draw();
    expect(
      screen.queryByRole("button", { name: /Delete all .* Office/ }),
    ).toBeNull();
  });

  it("filters choices, starts and cards, and keeps the circle", () => {
    const { container } = draw({ only: new Set(["p160"]) });
    expect(names()).toEqual(["$160"]);
    expect(screen.queryByText("Always")).toBeNull();
    expect(screen.queryByText("Office")).toBeNull();
    expect(container.querySelector(".sui-choice-mark--circle")).not.toBeNull();
    // Delete all still means all of them.
    button("Delete all 4 of Alex");
  });

  it("says so when the filter leaves nothing, and keeps the bar", () => {
    draw({ only: new Set() });
    screen.getByText("No option matches the filter.");
    screen.getByText("Press one to put it in");
    screen.getByLabelText("Filter options");
    expect(names()).toEqual([]);
    expect(screen.queryByText("Alex")).toBeNull();
  });

  it("folds a card, shows what is in, and opens in place", () => {
    draw({ cardSize: 1, target: open("desk") });
    expect(names().sort()).toEqual(["$150", "Close it", "Own desk"]);
    const more = button("Show 2 more of Alex");
    expect(more.textContent).toBe("2 more");
    expect(more.getAttribute("aria-expanded")).toBe("false");
    more.focus();
    fireEvent.click(more);
    expect(names()).toHaveLength(5);
    expect(document.activeElement).toBe(button("Show fewer of Alex"));
    expect(more.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(more);
    expect(names()).toHaveLength(3);
  });

  it("keeps a choice in place when a press takes it out of a folded card", () => {
    const { set } = draw({ cardSize: 1, target: open("desk") });
    // It pushes out the desk, which is past the limit of another card.
    fireEvent.click(button(/^Close it/));
    set({ target: open("close") });
    expect(names()).toContain("Own desk");
    // Another limit starts afresh.
    set({ target: open("close"), cardSize: 2 });
    expect(names()).not.toContain("Own desk");
  });

  it("shows notes and an effect, and room for one that is on its way", () => {
    const card = (effect: DatedChoice["effect"]): DatedChoiceCard => ({
      ...OFFICE,
      starts: [
        {
          start: on("2027-02-01"),
          choices: [
            choice("x", "Paint it", {
              notes: ["Quote", "from 2027-02-01"],
              effect,
            }),
          ],
        },
      ],
    });
    const { set, container } = draw({ cards: [card({ kind: "working out" })] });
    expect(container.textContent).toContain("Quote · from 2027-02-01");
    expect(container.textContent).toContain("2027-02-01 · Working out…");
    set({ cards: [card({ kind: "known", text: "-$5K/mo" })] });
    expect(container.textContent).toContain("2027-02-01 · -$5K/mo");
    // The width of the words stays with the figure.
    expect(screen.getByText("-$5K/mo").dataset.waiting).toBe("Working out…");
  });

  it("has no quiet line for a choice with no note and no effect", () => {
    const { container } = draw({
      cards: [
        {
          ...OFFICE,
          starts: [
            { start: on("2027-02-01"), choices: [choice("x", "Paint it", {})] },
          ],
        },
      ],
    });
    expect(screen.getByText("Paint it").parentElement?.childElementCount).toBe(
      1,
    );
    expect(container.textContent).not.toContain("·");
  });

  it("lets a line be picked up only when the page gives it a drag", () => {
    const drag = { onDragStart: vi.fn(), onDragEnd: vi.fn() };
    const { container, calls } = draw({
      cards: [
        {
          ...OFFICE,
          starts: [
            {
              start: on("2027-02-01"),
              choices: [choice("a", "A", { drag }), choice("b", "B")],
            },
          ],
        },
      ],
    });
    const lines = container.querySelectorAll<HTMLElement>(
      "[data-pass-through]",
    );
    expect([...lines].map((l) => l.getAttribute("draggable"))).toEqual([
      "true",
      null,
    ]);
    fireEvent.dragStart(lines[0]);
    fireEvent.dragEnd(lines[0]);
    expect(drag.onDragStart).toHaveBeenCalledTimes(1);
    expect(drag.onDragEnd).toHaveBeenCalledTimes(1);
    expect(calls.onPress).not.toHaveBeenCalled();
  });
});

it("refuses a card and a start with nothing in them, and a blank label", () => {
  // @ts-expect-error A card has at least one start.
  const noStarts: DatedChoiceCard = { id: "a", name: "A", starts: [] };
  // @ts-expect-error A start has at least one choice.
  const noChoices: DatedChoices = { start: on("2027-01-01"), choices: [] };
  // @ts-expect-error A start without a day says what it is.
  const blank: ChoiceStart = { kind: "words", label: "" };
  expect([noStarts, noChoices, blank]).toHaveLength(3);
});

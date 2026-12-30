import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { flush, installRects, pointer, rectOf } from "../../test-utils";
import { createDragScope } from "../../hooks/createDragScope";
import { RankedTable } from "../RankedTable";
import {
  type BoardCell,
  boardCellKey,
  WeekBoard,
  type WeekBoardCardData,
  type WeekBoardProps,
} from ".";

const DAYS = [
  { key: "mon", name: "Monday", short: "M", date: "11-30" },
  { key: "tue", name: "Tuesday", short: "T", date: "12-01" },
  { key: "wed", name: "Wednesday", short: "W", date: "12-02" },
];
const BLOCKS = [
  { key: "am", name: "Morning", hours: "9–12" },
  { key: "pm", name: "Afternoon", hours: "1–4" },
];
const LANES = [
  { key: "p", name: "Peter" },
  { key: "a", name: "Adlai" },
];
const key = (day: string, block: string, lane: string) =>
  boardCellKey({ day, block, lane });
const CARDS: Record<string, WeekBoardCardData> = {
  [key("mon", "am", "p")]: {
    id: "1",
    tag: "diddit",
    title: "Calendar",
    state: "slipped",
  },
  [key("mon", "am", "a")]: {
    id: "2",
    tag: "thor",
    title: "Sync",
    state: "met",
  },
  [key("tue", "am", "p")]: {
    id: "1",
    tag: "diddit",
    title: "Calendar",
    state: "planned",
  },
  [key("wed", "am", "a")]: {
    id: "3",
    tag: "stax",
    title: "Charts",
    state: "planned",
    icon: "clock",
    dimmed: true,
  },
};

const mount = (over: Partial<WeekBoardProps> = {}) => {
  const [cards, setCards] = createSignal(CARDS);
  const calls = {
    onMet: vi.fn(),
    onUnmet: vi.fn(),
    onRemove: vi.fn(),
    onOpen: vi.fn(),
  };
  const view = render(() => (
    <WeekBoard
      label="This week"
      days={DAYS}
      blocks={BLOCKS}
      lanes={LANES}
      now={{ day: "tue", block: "am" }}
      card={(c) => cards()[boardCellKey(c)]}
      details={(c) => <p>{`About ${cards()[boardCellKey(c)]?.title}`}</p>}
      {...calls}
      {...over}
    />
  ));
  const button = (name: string) => view.getByRole("button", { name });
  const card = (name: string) =>
    button(name).closest<HTMLElement>(".sui-week-board__card") as HTMLElement;
  return { ...view, ...calls, setCards, button, card };
};
const NOW_TEXT = "Peter, Tuesday morning: diddit, Calendar";
const NOW_CARD = `${NOW_TEXT}, in progress`;
const NEXT_CARD = "Adlai, Wednesday morning: stax, Charts, planned";
const tap = (el: HTMLElement) => {
  const down = Object.assign(new MouseEvent("pointerdown", { bubbles: true }), {
    pointerType: "touch",
  });
  el.dispatchEvent(down);
  fireEvent.click(el);
};

describe("WeekBoard", () => {
  it("is a table of days by lanes in each band, with one frame of now cells in one day", () => {
    const { container, getAllByRole } = mount();
    expect(getAllByRole("rowheader").map((h) => h.textContent)).toEqual([
      "Morning 9–12",
      "Peter",
      "Adlai",
      "Afternoon 1–4",
      "Peter",
      "Adlai",
    ]);
    const now = [...container.querySelectorAll('[data-time="now"]')];
    expect(now).toHaveLength(LANES.length);
    expect(
      new Set(now.map((td) => (td as HTMLTableCellElement).cellIndex)),
    ).toEqual(new Set([2]));
    expect(container.querySelectorAll(".sui-week-board__now")).toHaveLength(1);
  });

  it("each state is in words, and a button shows only where it can act", () => {
    const { queryAllByRole, button } = mount();
    const names = (start: string) =>
      queryAllByRole("button")
        .map((b) => b.getAttribute("aria-label") ?? "")
        .filter((n) => n.startsWith(start));
    expect(names("Mark done")).toEqual([
      "Mark done: Peter, Monday morning: diddit, Calendar, slipped",
      `Mark done: ${NOW_CARD}`,
    ]);
    expect(names("Undo done")).toEqual([
      "Undo done: Adlai, Monday morning: thor, Sync, done",
    ]);
    expect(names("Remove")).toEqual([
      `Remove: ${NOW_CARD}`,
      `Remove: ${NEXT_CARD}`,
    ]);
    expect(button(NEXT_CARD).textContent).toContain("stax");
  });

  it("without callbacks it is a read-only board: no card buttons, the same words", () => {
    const { container, getByText } = render(() => (
      <WeekBoard
        label="w"
        days={DAYS}
        blocks={BLOCKS}
        lanes={LANES}
        now={{ day: "tue", block: "am" }}
        card={(c) => CARDS[boardCellKey(c)]}
      />
    ));
    expect(container.querySelector("td button")).toBeNull();
    expect(getByText(NOW_CARD)).toBeTruthy();
  });

  it("tick, undo, remove and open each report their own cell and nothing else", () => {
    const { button, onMet, onUnmet, onRemove, onOpen } = mount();
    const cell = (day: string, lane: string): BoardCell => ({
      day,
      block: "am",
      lane,
    });
    fireEvent.click(button(`Mark done: ${NOW_CARD}`));
    fireEvent.click(
      button("Undo done: Adlai, Monday morning: thor, Sync, done"),
    );
    fireEvent.click(button(`Remove: ${NEXT_CARD}`));
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(button(NOW_CARD));
    expect([onMet, onUnmet, onRemove, onOpen].map((f) => f.mock.calls)).toEqual(
      [
        [[cell("tue", "p")]],
        [[cell("mon", "a")]],
        [[cell("wed", "a")]],
        [[cell("tue", "p")]],
      ],
    );
  });

  it("meeting the current card keeps its tick button, so focus stays on it", () => {
    const { button, setCards } = mount();
    const tick = button(`Mark done: ${NOW_CARD}`);
    tick.focus();
    const at = key("tue", "am", "p");
    setCards({ ...CARDS, [at]: { ...CARDS[at], state: "met" } });
    expect(document.activeElement).toBe(tick);
    expect(tick.getAttribute("aria-label")).toBe(
      `Undo done: ${NOW_TEXT}, done`,
    );
  });

  it("details show on keyboard focus, describe the card, and go on Escape or when the card does", () => {
    const { button, setCards } = mount();
    button(NOW_CARD).focus();
    expect(screen.getByRole("tooltip").textContent).toBe("About Calendar");
    expect(button(NOW_CARD).getAttribute("aria-describedby")).toBe(
      screen.getByRole("tooltip").id,
    );
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    button(NEXT_CARD).focus();
    expect(screen.getByRole("tooltip").textContent).toBe("About Charts");
    setCards({});
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("a first tap selects the card and shows its details, a second opens it, a tap elsewhere lets go", () => {
    const { button, card, onOpen } = mount();
    tap(button(NOW_CARD));
    expect(card(NOW_CARD).hasAttribute("data-selected")).toBe(true);
    expect(screen.getByRole("tooltip")).toBeTruthy();
    expect(onOpen).not.toHaveBeenCalled();
    document.body.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true }),
    );
    expect(card(NOW_CARD).hasAttribute("data-selected")).toBe(false);
    expect(screen.queryByRole("tooltip")).toBeNull();
    tap(button(NOW_CARD));
    tap(button(NOW_CARD));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("with nothing to open, a click holds the card until a second click, Escape or a press elsewhere", () => {
    // Not mount(): Solid ignores an undefined override, so onOpen would stay.
    const view = render(() => (
      <WeekBoard
        label="w"
        days={DAYS}
        blocks={BLOCKS}
        lanes={LANES}
        now={{ day: "tue", block: "am" }}
        card={(c) => CARDS[boardCellKey(c)]}
        details={(c) => <p>{`About ${CARDS[boardCellKey(c)]?.title}`}</p>}
      />
    ));
    const button = (name: string) => view.getByRole("button", { name });
    const card = (name: string) =>
      button(name).closest(".sui-week-board__card") as HTMLElement;
    const held = () => [
      card(NOW_CARD).hasAttribute("data-selected"),
      screen.queryByRole("tooltip")?.textContent,
    ];
    const click = () => {
      fireEvent.pointerDown(button(NOW_CARD));
      fireEvent.click(button(NOW_CARD));
    };
    const cell = card(NOW_CARD).closest("td") as HTMLElement;
    const other = card(NEXT_CARD).closest("td") as HTMLElement;
    const letGo = [
      click,
      () => fireEvent.keyDown(document.body, { key: "Escape" }),
      () => fireEvent.pointerDown(document.body),
    ];
    for (const end of letGo) {
      click();
      fireEvent.pointerLeave(cell);
      fireEvent.pointerEnter(other);
      fireEvent.pointerLeave(other);
      expect(held()).toEqual([true, "About Calendar"]);
      end();
      expect(held()).toEqual([false, undefined]);
    }
    // Keyboard focus on another card moves on from the held one.
    click();
    button(NEXT_CARD).focus();
    expect(held()).toEqual([false, "About Charts"]);
  });

  it("a click opens a card straight away when there is something to open", () => {
    const { button, card, onOpen } = mount();
    fireEvent.click(button(NOW_CARD));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(card(NOW_CARD).hasAttribute("data-selected")).toBe(false);
  });

  it("a cell with no card may say why, in plain text", () => {
    const { container } = mount({
      note: (c) => (c.day === "mon" ? "No record" : undefined),
    });
    const notes = [...container.querySelectorAll(".sui-week-board__note")].map(
      (n) => n.closest("td")?.dataset.cell,
    );
    expect(notes).toEqual([key("mon", "pm", "p"), key("mon", "pm", "a")]);
  });

  it("one piece of work in several cells is selected, described and removed in its own cell only", () => {
    const same: WeekBoardCardData = {
      id: "1",
      tag: "stax",
      title: "Data",
      state: "planned",
    };
    const { container, onRemove } = mount({
      card: (c) => (c.block === "am" && c.day !== "mon" ? same : undefined),
    });
    const cards = container.querySelectorAll<HTMLElement>(
      "button.sui-week-board__main",
    );
    expect(cards).toHaveLength(4);
    tap(cards[1]);
    expect(container.querySelectorAll("[data-selected]")).toHaveLength(1);
    expect([...cards].map((c) => c.hasAttribute("aria-describedby"))).toEqual([
      false,
      true,
      false,
      false,
    ]);
    fireEvent.click(container.querySelectorAll(".sui-week-board__remove")[1]);
    expect(onRemove).toHaveBeenCalledWith({
      day: "wed",
      block: "am",
      lane: "p",
    });
  });

  it("a now that has not started shows nowhere, but what is before it has passed", () => {
    const { container, button } = mount({
      now: { day: "tue", block: "am", started: false },
    });
    for (const mark of [
      ".sui-week-board__now",
      "[aria-current]",
      "[data-now]",
      '[data-time="now"]',
    ])
      expect(container.querySelector(mark)).toBeNull();
    // The card there waits: planned, and nothing to mark.
    expect(button(`${NOW_TEXT}, planned`)).toBeTruthy();
    const ticks = [...container.querySelectorAll(".sui-week-board__tick")].map(
      (t) => t.getAttribute("aria-label"),
    );
    expect(ticks).toEqual([
      "Mark done: Peter, Monday morning: diddit, Calendar, slipped",
      "Undo done: Adlai, Monday morning: thor, Sync, done",
    ]);
    const past = [
      ...container.querySelectorAll<HTMLElement>('[data-time="past"]'),
    ].map((c) => JSON.parse(c.dataset.cell ?? "")[0]);
    expect(new Set(past)).toEqual(new Set(["mon"]));
    expect(
      container
        .querySelector('[aria-pressed="true"]')
        ?.getAttribute("aria-label"),
    ).toBe("Tuesday 12-01");
  });

  it("today stays lit and opens the phone form when no block is running", () => {
    const lit = (root: HTMLElement) =>
      [...root.querySelectorAll("[aria-current]")].map(
        (e) => e.getAttribute("aria-label") ?? e.querySelector("abbr")?.title,
      );
    const open = (root: HTMLElement) =>
      root.querySelector('[aria-pressed="true"]')?.getAttribute("aria-label");
    // Tuesday after the last block: the next one is Wednesday's.
    const after = mount({
      now: { day: "wed", block: "am", started: false },
      today: "tue",
    }).container;
    expect([lit(after), open(after)]).toEqual([
      ["Tuesday 12-01", "Tuesday"],
      "Tuesday 12-01",
    ]);
    expect(after.querySelector(".sui-week-board__now, [data-now]")).toBeNull();
    expect(
      [...after.querySelectorAll("th[data-past] abbr")].map((a) =>
        a.getAttribute("title"),
      ),
    ).toEqual(["Monday"]);
    // A weekend is no column: the next block's day opens, and nothing is lit.
    const weekend = mount({
      now: { day: "mon", block: "am", started: false },
      today: "sun",
    }).container;
    expect([lit(weekend), open(weekend)]).toEqual([[], "Monday 11-30"]);
    // While a block runs, both show.
    const running = mount({ today: "tue" }).container;
    expect([
      lit(running).length,
      running.querySelectorAll(".sui-week-board__now").length,
    ]).toEqual([2, 1]);
  });

  it("a week that has passed: every block is behind, a slip can still be marked, and nothing is now", () => {
    const { container } = mount({ now: "passed", today: "wed" });
    const times = new Set(
      [...container.querySelectorAll("td[data-time]")].map((c) =>
        c.getAttribute("data-time"),
      ),
    );
    expect(times).toEqual(new Set(["past"]));
    expect(
      container.querySelector(".sui-week-board__now, [data-now]"),
    ).toBeNull();
    expect(
      [...container.querySelectorAll(".sui-week-board__tick")].map((t) =>
        t.getAttribute("aria-label"),
      ),
    ).toEqual([
      "Mark done: Peter, Monday morning: diddit, Calendar, slipped",
      "Undo done: Adlai, Monday morning: thor, Sync, done",
    ]);
    const open = (root: HTMLElement) =>
      root.querySelector('[aria-pressed="true"]')?.getAttribute("aria-label");
    expect(open(container)).toBe("Wednesday 12-02");
    expect(open(mount({ now: "passed" }).container)).toBe("Wednesday 12-02");
  });

  it("the day strip starts on today, picks another day, and obeys a controlled day", () => {
    const onDayChange = vi.fn();
    const pressed = (root: HTMLElement) =>
      [...root.querySelectorAll('[aria-pressed="true"]')].map((b) =>
        b.getAttribute("aria-label"),
      );
    const free = mount({ onDayChange });
    expect(pressed(free.container)).toEqual(["Tuesday 12-01"]);
    fireEvent.click(free.button("Wednesday 12-02"));
    expect(pressed(free.container)).toEqual(["Wednesday 12-02"]);
    expect(onDayChange).toHaveBeenCalledWith("wed");
    expect(
      free.container.querySelectorAll(
        "td.sui-week-board__cell:not([data-off-day])",
      ),
    ).toHaveLength(4);
    free.unmount();
    expect(pressed(mount({ day: "mon" }).container)).toEqual(["Monday 11-30"]);
    expect(pressed(mount({ now: null }).container)).toContain("Monday 11-30");
  });
});

describe("WeekBoard dragging", () => {
  let restore: (() => void) | undefined;
  afterEach(async () => {
    await flush();
    restore?.();
    restore = undefined;
  });
  const CELLS = BLOCKS.flatMap((b) =>
    LANES.flatMap((l) => DAYS.map((d) => key(d.key, b.key, l.key))),
  );
  /** Cells are 100 by 40 in table order; the names are a 50px column on the left. */
  const layOut = () => {
    const box = (i: number) =>
      rectOf({
        left: 50 + (i % 3) * 100,
        top: Math.floor(i / 3) * 40,
        width: 99,
        height: 39,
      });
    restore = installRects((el) => {
      const cell = (el as HTMLElement).dataset?.cell;
      if (cell) return box(CELLS.indexOf(cell));
      if (el.classList.contains("sui-week-board__lane"))
        return rectOf({ left: 0, top: 0, width: 50, height: 160 });
      return el.classList.contains("sui-week-board__scroll")
        ? rectOf({ left: 0, top: 0, width: 350, height: 160 })
        : null;
    });
  };
  const over = (day: string, block: string, lane: string) => {
    const i = CELLS.indexOf(key(day, block, lane));
    return {
      clientX: 100 + (i % 3) * 100,
      clientY: 20 + Math.floor(i / 3) * 40,
    };
  };
  const drag = (
    from: HTMLElement,
    to: { clientX: number; clientY: number },
  ) => {
    const p = pointer(from);
    p.down({ clientX: 0, clientY: 0 });
    p.move(to);
    return p;
  };

  it("a card dropped on another person's cell reports where it came from and went", () => {
    const onPlace = vi.fn();
    const { button, card, container } = mount({ onPlace });
    layOut();
    const p = drag(button(NOW_CARD), over("wed", "pm", "a"));
    expect(card(NOW_CARD).hasAttribute("data-dragging")).toBe(true);
    expect(
      [...container.querySelectorAll<HTMLElement>("[data-over]")].map(
        (c) => c.dataset.cell,
      ),
    ).toEqual([key("wed", "pm", "a")]);
    p.up();
    expect(onPlace.mock.calls).toEqual([
      [
        {
          id: "1",
          from: { day: "tue", block: "am", lane: "p" },
          to: { day: "wed", block: "pm", lane: "a" },
        },
      ],
    ]);
  });

  it("a past cell, its own cell and the names refuse, and so does the tick as a handle", () => {
    const onPlace = vi.fn();
    const { button, container } = mount({ onPlace });
    layOut();
    for (const to of [
      over("mon", "pm", "a"),
      over("tue", "am", "p"),
      { clientX: 20, clientY: 20 },
    ]) {
      const p = drag(button(NOW_CARD), to);
      expect(container.querySelector("[data-over]")).toBeNull();
      p.up();
    }
    drag(button(`Mark done: ${NOW_CARD}`), over("wed", "pm", "a")).up();
    expect(onPlace).not.toHaveBeenCalled();
  });

  it("a drop on a past cell is reported to onRefuse, never placed, and never outlined", () => {
    const onPlace = vi.fn();
    const onRefuse = vi.fn();
    const { button, container } = mount({ onPlace, onRefuse });
    layOut();
    const p = drag(button(NOW_CARD), over("mon", "pm", "a"));
    expect(container.querySelector("[data-over]")).toBeNull();
    expect(onRefuse).not.toHaveBeenCalled();
    p.up();
    expect(onRefuse.mock.calls).toEqual([
      [
        {
          id: "1",
          from: { day: "tue", block: "am", lane: "p" },
          to: { day: "mon", block: "pm", lane: "a" },
        },
      ],
    ]);
    drag(button(NOW_CARD), over("tue", "am", "p")).up();
    drag(button(NOW_CARD), over("wed", "pm", "a")).up();
    expect([onRefuse.mock.calls.length, onPlace.mock.calls.length]).toEqual([
      1, 1,
    ]);
  });

  it("before a block starts, the blocks behind it still refuse and it still takes a drop", () => {
    const onPlace = vi.fn();
    const onRefuse = vi.fn();
    const { button } = mount({
      onPlace,
      onRefuse,
      now: { day: "tue", block: "pm", started: false },
    });
    layOut();
    const from = button(NEXT_CARD);
    drag(from, over("tue", "am", "a")).up();
    drag(from, over("tue", "pm", "a")).up();
    expect(onRefuse.mock.calls.map(([p]) => p.to)).toEqual([
      { day: "tue", block: "am", lane: "a" },
    ]);
    expect(onPlace.mock.calls.map(([p]) => p.to)).toEqual([
      { day: "tue", block: "pm", lane: "a" },
    ]);
  });

  it("a week that has passed refuses every drop", () => {
    const onPlace = vi.fn();
    const onRefuse = vi.fn();
    const { button } = mount({ onPlace, onRefuse, now: "passed" });
    layOut();
    drag(button(NEXT_CARD), over("wed", "pm", "a")).up();
    expect([onPlace.mock.calls.length, onRefuse.mock.calls.length]).toEqual([
      0, 1,
    ]);
  });

  it("only planned cards drag, and none without onPlace", () => {
    const grabs = (root: HTMLElement) =>
      [...root.querySelectorAll("[data-grab]")].map((c) =>
        c.getAttribute("data-state"),
      );
    expect(grabs(mount({ onPlace: vi.fn() }).container)).toEqual([
      "planned",
      "planned",
    ]);
    expect(grabs(mount().container)).toEqual([]);
  });

  it("shares a drag with a ranked table: a row lands on a cell, a card on the list", () => {
    const onPlace = vi.fn();
    const onDropCard = vi.fn();
    const onMove = vi.fn();
    const { getByRole, container } = render(() => {
      const scope = createDragScope();
      return (
        <>
          <WeekBoard
            label="w"
            days={DAYS}
            blocks={BLOCKS}
            lanes={LANES}
            now={{ day: "tue", block: "am" }}
            card={(c) => CARDS[boardCellKey(c)]}
            onOpen={vi.fn()}
            onPlace={onPlace}
            drag={scope}
          />
          <RankedTable
            label="t"
            items={["9"]}
            getId={(i) => i}
            rank={() => 1}
            title={() => "Report"}
            headers={{
              rank: "r",
              lead: "l",
              title: "t",
              status: "s",
              trailing: "p",
            }}
            lead={() => null}
            status={() => ""}
            trailing={() => null}
            onMove={onMove}
            onDropCard={onDropCard}
            drag={scope}
          />
        </>
      );
    });
    layOut();
    const boardOnly = restore;
    const undo = installRects((el) =>
      el.classList.contains("sui-ranked-table")
        ? rectOf({ left: 0, top: 500, width: 350, height: 100 })
        : null,
    );
    restore = () => {
      undo();
      boardOnly?.();
    };
    drag(
      getByRole("button", { name: /^Move Report/ }),
      over("wed", "am", "p"),
    ).up();
    expect(onPlace.mock.calls).toEqual([
      [{ id: "9", to: { day: "wed", block: "am", lane: "p" } }],
    ]);
    const p = drag(getByRole("button", { name: NOW_CARD }), {
      clientX: 100,
      clientY: 550,
    });
    expect(container.querySelector("[data-drop-card]")).not.toBeNull();
    p.up();
    expect(onDropCard.mock.calls).toEqual([
      [{ id: "1", from: { day: "tue", block: "am", lane: "p" } }],
    ]);
    expect(onMove).not.toHaveBeenCalled();
  });
});

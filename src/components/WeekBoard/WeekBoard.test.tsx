import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { type BoardCell, boardCellKey, WeekBoard, type WeekBoardCardData, type WeekBoardProps } from ".";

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
const key = (day: string, block: string, lane: string) => boardCellKey({ day, block, lane });
const CARDS: Record<string, WeekBoardCardData> = {
  [key("mon", "am", "p")]: { id: "1", tag: "diddit", title: "Calendar", state: "slipped" },
  [key("mon", "am", "a")]: { id: "2", tag: "thor", title: "Sync", state: "met" },
  [key("tue", "am", "p")]: { id: "1", tag: "diddit", title: "Calendar", state: "planned" },
  [key("wed", "am", "a")]: { id: "3", tag: "stax", title: "Charts", state: "planned", icon: "clock", dimmed: true },
};

const mount = (over: Partial<WeekBoardProps> = {}) => {
  const [cards, setCards] = createSignal(CARDS);
  const calls = { onMet: vi.fn(), onUnmet: vi.fn(), onRemove: vi.fn(), onOpen: vi.fn() };
  const view = render(() => (
    <WeekBoard label="This week" days={DAYS} blocks={BLOCKS} lanes={LANES} now={{ day: "tue", block: "am" }}
      card={(c) => cards()[boardCellKey(c)]} details={(c) => <p>{`About ${cards()[boardCellKey(c)]?.title}`}</p>}
      {...calls} {...over} />
  ));
  const button = (name: string) => view.getByRole("button", { name });
  const card = (name: string) => button(name).closest<HTMLElement>(".sui-week-board__card") as HTMLElement;
  return { ...view, ...calls, setCards, button, card };
};
const NOW_CARD = "Peter, Tuesday morning: diddit, Calendar";
const NEXT_CARD = "Adlai, Wednesday morning: stax, Charts";
const tap = (el: HTMLElement) => {
  const down = Object.assign(new MouseEvent("pointerdown", { bubbles: true }), { pointerType: "touch" });
  el.dispatchEvent(down);
  fireEvent.click(el);
};

describe("WeekBoard", () => {
  it("is a table of days by lanes in each band, with one frame of now cells in one day", () => {
    const { container, getAllByRole } = mount();
    expect(getAllByRole("rowheader").map((h) => h.textContent)).toEqual([
      "Morning 9–12", "Peter", "Adlai", "Afternoon 1–4", "Peter", "Adlai",
    ]);
    const now = [...container.querySelectorAll('[data-time="now"]')];
    expect(now).toHaveLength(LANES.length);
    expect(new Set(now.map((td) => (td as HTMLTableCellElement).cellIndex))).toEqual(new Set([2]));
    expect(container.querySelectorAll(".sui-week-board__now")).toHaveLength(1);
  });

  it("each state is in words, and a button shows only where it can act", () => {
    const { queryAllByRole, button } = mount();
    const names = (start: string) =>
      queryAllByRole("button").map((b) => b.getAttribute("aria-label") ?? "").filter((n) => n.startsWith(start));
    expect(names("Mark met")).toEqual([
      "Mark met: Peter, Monday morning: diddit, Calendar, slipped",
      `Mark met: ${NOW_CARD}`,
    ]);
    expect(names("Undo met")).toEqual(["Undo met: Adlai, Monday morning: thor, Sync, met"]);
    expect(names("Remove")).toEqual([`Remove: ${NOW_CARD}`, `Remove: ${NEXT_CARD}`]);
    expect(button(NEXT_CARD).textContent).toContain("stax");
  });

  it("without callbacks it is a read-only board: no card buttons, the same words", () => {
    const { container, getByText } = render(() => (
      <WeekBoard label="w" days={DAYS} blocks={BLOCKS} lanes={LANES} now={{ day: "tue", block: "am" }}
        card={(c) => CARDS[boardCellKey(c)]} />
    ));
    expect(container.querySelector("td button")).toBeNull();
    expect(getByText(NOW_CARD)).toBeTruthy();
  });

  it("tick, undo, remove and open each report their own cell and nothing else", () => {
    const { button, onMet, onUnmet, onRemove, onOpen } = mount();
    const cell = (day: string, lane: string): BoardCell => ({ day, block: "am", lane });
    fireEvent.click(button(`Mark met: ${NOW_CARD}`));
    fireEvent.click(button("Undo met: Adlai, Monday morning: thor, Sync, met"));
    fireEvent.click(button(`Remove: ${NEXT_CARD}`));
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(button(NOW_CARD));
    expect([onMet, onUnmet, onRemove, onOpen].map((f) => f.mock.calls)).toEqual([
      [[cell("tue", "p")]], [[cell("mon", "a")]], [[cell("wed", "a")]], [[cell("tue", "p")]],
    ]);
  });

  it("meeting the current card keeps its tick button, so focus stays on it", () => {
    const { button, setCards } = mount();
    const tick = button(`Mark met: ${NOW_CARD}`);
    tick.focus();
    const at = key("tue", "am", "p");
    setCards({ ...CARDS, [at]: { ...CARDS[at], state: "met" } });
    expect(document.activeElement).toBe(tick);
    expect(tick.getAttribute("aria-label")).toBe(`Undo met: ${NOW_CARD}, met`);
  });

  it("details show on keyboard focus, describe the card, and go on Escape or when the card does", () => {
    const { button, setCards } = mount();
    button(NOW_CARD).focus();
    expect(screen.getByRole("tooltip").textContent).toBe("About Calendar");
    expect(button(NOW_CARD).getAttribute("aria-describedby")).toBe(screen.getByRole("tooltip").id);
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
    document.body.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    expect(card(NOW_CARD).hasAttribute("data-selected")).toBe(false);
    expect(screen.queryByRole("tooltip")).toBeNull();
    tap(button(NOW_CARD));
    tap(button(NOW_CARD));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("the day strip starts on today, picks another day, and obeys a controlled day", () => {
    const onDayChange = vi.fn();
    const pressed = (root: HTMLElement) =>
      [...root.querySelectorAll('[aria-pressed="true"]')].map((b) => b.getAttribute("aria-label"));
    const free = mount({ onDayChange });
    expect(pressed(free.container)).toEqual(["Tuesday 12-01"]);
    fireEvent.click(free.button("Wednesday 12-02"));
    expect(pressed(free.container)).toEqual(["Wednesday 12-02"]);
    expect(onDayChange).toHaveBeenCalledWith("wed");
    expect(free.container.querySelectorAll("td.sui-week-board__cell:not([data-off-day])")).toHaveLength(4);
    free.unmount();
    expect(pressed(mount({ day: "mon" }).container)).toEqual(["Monday 11-30"]);
    expect(pressed(mount({ now: null }).container)).toContain("Monday 11-30");
  });
});

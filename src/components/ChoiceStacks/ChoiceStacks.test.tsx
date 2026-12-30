import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChoiceOption } from "./ChoiceOption";
import { ChoiceCardHead } from "./ChoiceStacksParts";
import {
  type ChoiceStackGroup,
  ChoiceStacks,
  type StackCardSize,
  type StackedChoice,
} from "./index";
import { faceOf, matchWords, stackWords } from "./stackWords";

const put = vi.fn();
const other = vi.fn();
afterEach(() => vi.clearAllMocks());

const choice = (
  id: string,
  more: Partial<StackedChoice> = {},
): StackedChoice => ({
  id,
  name: `Plan ${id}`,
  source: "Payroll · from Jun 1",
  selected: false,
  put: { label: `Put in ${id}`, onClick: () => put(id) },
  edit: { label: `Change ${id}`, onClick: () => other(id) },
  ...more,
});
const group = (
  id: string,
  choices: readonly StackedChoice[],
  total = choices.length,
): ChoiceStackGroup => ({
  id,
  name: `Group ${id}`,
  note: "Pick one",
  total,
  choices,
});

const big = (ids = ["b1", "b2", "b3"], total = 3) =>
  group(
    "big",
    ids.map((id) => choice(id)),
    total,
  );
const small = () => group("small", [choice("s1")]);

const mount = (
  start: readonly ChoiceStackGroup[] = [small(), big()],
  canSize = true,
) => {
  const [size, setSize] = createSignal<StackCardSize>(2);
  const [groups, setGroups] = createSignal(start);
  const [topKey, setTopKey] = createSignal("a");
  const clear = vi.fn();
  const onPick = vi.fn();
  const { container } = render(() => (
    <div style={{ "overflow-y": "auto" }}>
      <ChoiceStacks
        label="Options"
        hint="Press one"
        groups={groups()}
        cardSize={size()}
        onCardSize={canSize ? setSize : undefined}
        filter={{
          label: "Filter options",
          placeholder: "Filter",
          words: "",
          kinds: [
            {
              id: "owner",
              label: "Owner",
              several: (n) => `${n}`,
              choices: [{ value: "a", label: "Ann", tag: "Ann" }],
              picked: [],
            },
          ],
          onWords: () => {},
          onPick: () => {},
        }}
        sort={{
          options: [
            { id: "name", label: "Name" },
            { id: "day", label: "Start day" },
          ],
          picked: "name",
          onPick,
        }}
        empty={{
          message: "Nothing matches.",
          action: { label: "Clear it", onClick: clear },
        }}
        topKey={topKey()}
      />
    </div>
  ));
  return {
    setGroups,
    setTopKey,
    clear,
    scroller: container.firstElementChild as HTMLElement,
  };
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const stack = () => button(/^Open Group big/);
const back = () =>
  screen.queryByRole("button", { name: "Back to all of Options" });

describe("ChoiceStacks", () => {
  it("shows a small group's choices, and stacks a big one", () => {
    mount();
    expect(button("Put in s1")).toBeTruthy();
    expect(stack().textContent).toContain("Plan b1");
    expect(stack().textContent).not.toContain("Plan b3");
    expect(screen.queryByRole("button", { name: "Put in b1" })).toBeNull();
  });

  it("opens a stack onto Back, and Back and Escape return to the stack", () => {
    mount();
    fireEvent.click(stack());
    expect(document.activeElement).toBe(back());
    expect(button("Put in b3")).toBeTruthy();
    expect(screen.queryByText("Plan s1")).toBeNull();
    fireEvent.click(back()!);
    expect(document.activeElement).toBe(stack());
    fireEvent.click(stack());
    fireEvent.keyDown(button("Put in b2"), { key: "Escape" });
    expect(back()).toBeNull();
    expect(document.activeElement).toBe(stack());
  });

  it("an Escape in the filter or in the sort's list doesn't close the stack", async () => {
    mount();
    fireEvent.click(stack());
    const box = screen.getByRole("combobox");
    fireEvent.click(box);
    fireEvent.keyDown(box, { key: "Escape" });
    fireEvent.keyDown(box, { key: "Escape" });
    expect(back()).toBeTruthy();
    fireEvent.keyDown(button(/^Sort by/), { key: "Enter" });
    fireEvent.keyDown(
      await screen.findByRole("option", { name: "Start day" }),
      {
        key: "Escape",
      },
    );
    expect(back()).toBeTruthy();
  });

  const pickSize = async (size: string) => {
    fireEvent.keyDown(button(/^Options per card/), { key: "Enter" });
    fireEvent.keyDown(await screen.findByRole("option", { name: size }), {
      key: "Enter",
    });
  };

  it("the reader picks how many choices a card shows", async () => {
    mount();
    await pickSize("3");
    expect(screen.queryByRole("button", { name: /^Open Group big/ })).toBeNull();
    expect(button("Put in b3")).toBeTruthy();
    await pickSize("1");
    expect(stack().textContent).not.toContain("Plan b2");
  });

  it("another number of choices leaves the open stack open", async () => {
    mount();
    fireEvent.click(stack());
    await pickSize("4");
    expect(back()).toBeTruthy();
    fireEvent.click(back()!);
    expect(button("Put in b3")).toBeTruthy();
  });

  it("has no control for the number without onCardSize", () => {
    mount(undefined, false);
    expect(
      screen.queryByRole("button", { name: /^Options per card/ }),
    ).toBeNull();
  });

  it("an open group stays open when a filter leaves nothing of it", () => {
    const { setGroups, clear } = mount();
    fireEvent.click(stack());
    setGroups([small(), big([], 3)]);
    expect(screen.getByText("Nothing matches.")).toBeTruthy();
    expect(screen.getByText("Group big")).toBeTruthy();
    fireEvent.click(button("Clear it"));
    expect(clear).toHaveBeenCalledOnce();
    // The group isn't drawn at the top, so the keyboard goes to the filter.
    fireEvent.click(back()!);
    expect(screen.queryByText("Group big")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    setGroups([small(), big()]);
    expect(stack()).toBeTruthy();
  });

  it("returns to a card when the filter made one of the stack", () => {
    const { setGroups } = mount();
    fireEvent.click(stack());
    setGroups([small(), big(["b2"], 3)]);
    fireEvent.click(back()!);
    expect(screen.getByText("1 of 3 match")).toBeTruthy();
    expect(document.activeElement?.textContent).toContain("Plan b2");
  });

  it("goes back to all the groups when the page takes the open one away", () => {
    const { setGroups } = mount();
    fireEvent.click(stack());
    setGroups([small()]);
    expect(back()).toBeNull();
    expect(button("Put in s1")).toBeTruthy();
    setGroups([small(), big()]);
    expect(back()).toBeNull();
  });

  it("shows the empty message when no group is left", () => {
    mount([big([], 3)]);
    expect(screen.getByText("Nothing matches.")).toBeTruthy();
  });

  it("the keyboard stays on its button with an equal new list and in a new order", () => {
    const { setGroups } = mount();
    const held = button("Change s1");
    held.focus();
    setGroups([small(), big()]);
    expect(document.activeElement).toBe(held);
    setGroups([big(), small()]);
    expect(document.activeElement).toBe(held);
    fireEvent.click(stack());
    const inside = button("Put in b1");
    inside.focus();
    setGroups([small(), big(["b3", "b2", "b1"])]);
    expect(document.activeElement).toBe(inside);
    expect(inside.isConnected).toBe(true);
  });

  it("a press on the card puts it in once, and another button doesn't", () => {
    mount();
    fireEvent.click(button("Change s1"));
    expect(other).toHaveBeenCalledWith("s1");
    expect(put).not.toHaveBeenCalled();
    fireEvent.click(button("Put in s1"));
    expect(put).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("Plan s1"));
    expect(put).toHaveBeenCalledTimes(2);
  });

  it("scrolls to the top when topKey changes", () => {
    const { setTopKey, setGroups, scroller } = mount();
    const scrollTo = vi.fn();
    scroller.scrollTo = scrollTo as typeof scroller.scrollTo;
    setGroups([big(), small()]);
    expect(scrollTo).not.toHaveBeenCalled();
    setTopKey("b");
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  });
});

describe("the parts of ChoiceStacks", () => {
  it("a choice that can't be put in is not a button", () => {
    render(() => (
      <ChoiceOption
        choice={choice("x", {
          put: { label: "It is always in", disabled: true, onClick: put },
        })}
      />
    ));
    fireEvent.click(screen.getByText("Plan x"));
    expect(put).not.toHaveBeenCalled();
    expect(button("It is always in").hasAttribute("disabled")).toBe(true);
  });

  it("a card's head has no count without one", () => {
    render(() => <ChoiceCardHead name="Truck">Rent it</ChoiceCardHead>);
    expect(screen.getByText("Truck").parentElement?.textContent).toBe("Truck");
  });

  it("counts what is in, and what matches", () => {
    const some = [choice("1"), choice("2", { selected: true }), choice("3")];
    expect(stackWords(group("g", some))).toBe("1 of 3 in");
    expect(stackWords(group("g", some, 7))).toBe("3 of 7 match");
    expect(stackWords(group("g", [choice("1"), choice("3")]))).toBe(
      "2 options",
    );
    expect(stackWords(group("g", [choice("1")]))).toBe("1 option");
    expect(matchWords(group("g", some))).toBeUndefined();
    expect(faceOf(some, 2).map((c) => c.id)).toEqual(["2", "1"]);
  });
});

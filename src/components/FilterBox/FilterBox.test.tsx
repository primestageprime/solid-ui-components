import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { FilterListRow } from "./FilterBoxParts";
import { FilterBox, type FilterKind } from "./index";

type Picks = Readonly<Record<string, readonly string[]>>;

const mount = (start: Picks = {}) => {
  const [words, setWords] = createSignal("");
  const [picks, setPicks] = createSignal<Picks>({
    owner: [],
    plan: [],
    ...start,
  });
  const kinds = (): readonly FilterKind[] => [
    {
      id: "owner",
      label: "Owner",
      several: (n) => `${n} owners`,
      choices: ["Sales", "Jane Doe", "Jan Smith", "January team"].map(
        (name) => ({ value: name, label: name, tag: name }),
      ),
      picked: picks().owner,
    },
    {
      id: "plan",
      label: "In a plan",
      several: (n) => `In ${n} plans`,
      choices: [
        { value: "busy", label: "Busy summer", tag: "In Busy summer" },
        { value: "quiet", label: "Quiet winter", tag: "In Quiet winter" },
      ],
      picked: picks().plan,
    },
  ];
  render(() => (
    <FilterBox
      label="Filter options"
      placeholder="Filter"
      words={words()}
      kinds={kinds()}
      onWords={setWords}
      onPick={(kind, picked) => setPicks((all) => ({ ...all, [kind]: picked }))}
    />
  ));
  const box = screen.getByRole<HTMLInputElement>("combobox", {
    name: "Filter options",
  });
  const type = (value: string) => fireEvent.input(box, { target: { value } });
  const key = (name: string) => fireEvent.keyDown(box, { key: name });
  const options = () =>
    screen.queryAllByRole("option").map((o) => o.textContent);
  const marked = () =>
    document.getElementById(box.getAttribute("aria-activedescendant") ?? "")
      ?.textContent;
  return { box, type, key, options, marked, picks, words };
};

describe("FilterBox", () => {
  it("lists every filter on a press, and marks the picked ones", () => {
    const { box, options, picks } = mount({ owner: ["Sales"] });
    expect(options()).toEqual([]);
    expect(box.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(box);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(options()).toHaveLength(6);
    const option = (name: string) => screen.getByRole("option", { name });
    expect(option("Sales").getAttribute("aria-selected")).toBe("true");
    fireEvent.click(option("Busy summer"));
    expect(picks().plan).toEqual(["busy"]);
    // The list stays for the next pick, and the keyboard stays in the box.
    expect(options()).toHaveLength(6);
    expect(document.activeElement).toBe(box);
    fireEvent.click(option("Sales"));
    expect(picks().owner).toEqual([]);
  });

  it("closes the list while words are typed, and offers two filters they name", () => {
    const { box, type, options, picks, words } = mount({ owner: ["Jane Doe"] });
    fireEvent.click(box);
    type("jan");
    // Jane Doe is picked already, so it is not offered.
    expect(options()).toEqual(["Jan Smith", "January team"]);
    type("sum");
    expect(options()).toEqual(["In Busy summer"]);
    type("truck");
    expect(options()).toEqual([]);
    expect(box.getAttribute("aria-expanded")).toBe("false");
    type("bus");
    fireEvent.click(screen.getByRole("option"));
    expect(picks().plan).toEqual(["busy"]);
    expect(words()).toBe("");
    expect(options()).toEqual([]);
  });

  it("leaves the list closed when the cross clears the words, until the next press", () => {
    const { box, type, options, words } = mount();
    fireEvent.click(box);
    type("truck");
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(words()).toBe("");
    expect(options()).toEqual([]);
    expect(document.activeElement).toBe(box);
    fireEvent.click(box);
    expect(options()).toHaveLength(6);
  });

  it("picks with the arrow keys and Enter", () => {
    const { key, marked, picks, type } = mount();
    key("ArrowDown");
    expect(marked()).toBeUndefined();
    key("ArrowDown");
    expect(marked()).toBe("Sales");
    key("ArrowUp");
    expect(marked()).toBe("Quiet winter");
    key("Enter");
    expect(picks().plan).toEqual(["quiet"]);
    type("ja");
    expect(marked()).toBeUndefined();
    key("ArrowDown");
    expect(marked()).toBe("Jane Doe");
    key("Enter");
    expect(picks().owner).toEqual(["Jane Doe"]);
  });

  it("keeps the Escape that closes its list, and passes on the next one", () => {
    const { box, key, options } = mount();
    fireEvent.click(box);
    expect(key("Escape")).toBe(false);
    expect(options()).toEqual([]);
    expect(key("Escape")).toBe(true);
  });

  it("closes the list when the keyboard leaves the box", () => {
    const { box, options } = mount();
    fireEvent.click(box);
    fireEvent.focusOut(box, { relatedTarget: document.body });
    expect(options()).toEqual([]);
  });

  it("draws one tag for each kind, and takes them out", () => {
    const { box, key, picks, type } = mount({
      owner: ["Sales", "Jane Doe"],
      plan: ["busy"],
    });
    expect(box.placeholder).toBe("");
    expect(screen.getByText("2 owners")).toBeTruthy();
    // Backspace belongs to the words while there are any.
    type("a");
    key("Backspace");
    expect(picks().plan).toEqual(["busy"]);
    type("");
    key("Backspace");
    expect(picks().plan).toEqual([]);
    key("Backspace");
    expect(picks().owner).toEqual(["Sales"]);
    fireEvent.click(
      screen.getByRole("button", { name: "Remove the filter Sales" }),
    );
    expect(picks().owner).toEqual([]);
    expect(document.activeElement).toBe(box);
    expect(box.placeholder).toBe("Filter");
  });

  it("a press on a tag's cross doesn't open the list", () => {
    const { options } = mount({ owner: ["Sales"] });
    fireEvent.click(
      screen.getByRole("button", { name: "Remove the filter Sales" }),
    );
    expect(options()).toEqual([]);
  });

  it("a list row says that it is picked", () => {
    render(() => (
      <FilterListRow
        id="r"
        label="Sales"
        checkIcon="✓"
        picked
        highlighted={false}
        onPoint={() => {}}
        onPick={() => {}}
      />
    ));
    expect(screen.getByRole("option").getAttribute("aria-selected")).toBe(
      "true",
    );
  });
});

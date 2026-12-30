import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Picker, type PickerOption } from "./index";

afterEach(cleanup);

type Id = "base" | "lean" | "sold" | "growth";
const OPTIONS: readonly PickerOption<Id>[] = [
  { id: "base", label: "Baseline", mark: { color: "#a855f7" } },
  { id: "lean", label: "Lean" },
  { id: "sold", label: "Sell the yard", refused: "Set a sale price first." },
  { id: "growth", label: "Growth" },
];

const trigger = () => screen.getByRole("button", { name: /Scenario/ });
const open = async () => {
  fireEvent.keyDown(trigger(), { key: "Enter" });
  await screen.findByRole("listbox");
};
const option = (name: string) => screen.getByRole("option", { name });
const listGone = () => waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());

const setup = (first: Id | null, extra: Partial<Parameters<typeof Picker<Id>>[0]> = {}) => {
  const [picked, setPicked] = createSignal<Id | null>(first);
  const onPick = vi.fn((id: Id) => setPicked(id));
  render(() => (
    <Picker label="Scenario" options={OPTIONS} picked={picked()} onPick={onPick} {...extra} />
  ));
  return { onPick, picked };
};

describe("Picker", () => {
  it("is named by its label, and shows the placeholder until something is picked", () => {
    setup(null, { placeholder: "Pick a scenario" });
    expect(trigger().querySelector("[id$=value]")?.textContent).toBe("Pick a scenario");
  });

  it("reports the picked id, shows it, and closes", async () => {
    const { onPick } = setup("base");
    await open();
    fireEvent.keyDown(option("Growth"), { key: "Enter" });
    expect(onPick.mock.calls).toEqual([["growth"]]);
    await listGone();
    expect(trigger().querySelector("[id$=value]")?.textContent).toBe("Growth");
  });

  it("closes on a pick of the picked option, and never reports null", async () => {
    const { onPick, picked } = setup("base");
    await open();
    expect(option("Baseline").getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(option("Baseline"), { key: "Enter" });
    await listGone();
    expect(onPick).not.toHaveBeenCalled();
    expect(picked()).toBe("base");
  });

  it("reports nothing when the picked option leaves the list", async () => {
    const [options, setOptions] = createSignal(OPTIONS);
    const onPick = vi.fn();
    render(() => <Picker label="Scenario" options={options()} picked="base" onPick={onPick} />);
    setOptions(OPTIONS.slice(1));
    await Promise.resolve();
    expect(onPick).not.toHaveBeenCalled();
    expect(trigger().querySelector("[id$=value]")?.textContent).toBe("Select…");
  });

  it("keeps a refused option in reach, describes it with its reason, and does not pick it", async () => {
    const { onPick } = setup("base");
    await open();
    const sold = option("Sell the yard");
    expect(sold.getAttribute("aria-disabled")).toBe("true");
    const why = document.getElementById(sold.getAttribute("aria-describedby") ?? "");
    expect(why?.textContent).toBe("Set a sale price first.");
    fireEvent.focus(sold);
    expect((await screen.findByRole("tooltip")).textContent).toBe("Set a sale price first.");
    expect(document.querySelector("[title]")).toBeNull();
    fireEvent.keyDown(sold, { key: "Enter" });
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).not.toBeNull();
  });

  it("steps past a refused option with the arrow keys while closed, and stops at the end", () => {
    const { onPick } = setup("lean");
    fireEvent.keyDown(trigger(), { key: "ArrowRight" });
    fireEvent.keyDown(trigger(), { key: "ArrowRight" });
    fireEvent.keyDown(trigger(), { key: "ArrowLeft" });
    expect(onPick.mock.calls).toEqual([["growth"], ["lean"]]);
  });

  it("holds the room of every name in the trigger, out of the accessible name", () => {
    setup("lean");
    const names = [...OPTIONS.map((o) => o.label), "Select…"];
    const sizers = [...trigger().querySelectorAll("[data-sizer]")];
    // Once for the natural width, and once for the least width.
    expect(sizers.map((s) => s.textContent)).toEqual([...names, ...names]);
    expect(sizers.every((s) => s.getAttribute("aria-hidden") === "true")).toBe(true);
  });

  it("marks the name that is shown, which alone sizes the trigger in an app header", async () => {
    setup(null);
    const marked = () =>
      [...trigger().querySelectorAll("[data-sizer][data-picked]")].map((s) => s.textContent);
    expect(marked()).toEqual(["Select…", "Select…"]);
    await open();
    fireEvent.keyDown(option("Growth"), { key: "Enter" });
    expect(marked()).toEqual(["Growth", "Growth"]);
  });

  it("draws the check in every row, so a picked row is no wider", async () => {
    setup("lean");
    await open();
    expect(document.querySelectorAll(".sui-picker__check")).toHaveLength(OPTIONS.length);
  });

  it("keeps a row's action outside the option, and reaches it with the right arrow", async () => {
    const remove = vi.fn();
    const { onPick } = setup("base", {
      rowAction: (row) => (
        <button type="button" onClick={() => remove(row.option.id)}>
          Delete {row.option.label}
        </button>
      ),
    });
    await open();
    fireEvent.keyDown(option("Lean"), { key: "ArrowRight" });
    const button = screen.getByRole("button", { name: "Delete Lean" });
    expect(document.activeElement).toBe(button);
    expect(button.closest('[role="option"]')).toBeNull();
    fireEvent.click(button);
    expect(remove).toHaveBeenCalledWith("lean");
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(option("Lean"));
  });

  it("closes when the reader runs the footer's action", async () => {
    const add = vi.fn();
    setup("base", {
      footer: (
        <button type="button" onClick={add}>
          Add one
        </button>
      ),
    });
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Add one" }));
    expect(add).toHaveBeenCalledOnce();
    await listGone();
  });

  it("closes on a click elsewhere while a reason is open", async () => {
    setup("base");
    await open();
    fireEvent.focus(option("Sell the yard"));
    await screen.findByRole("tooltip");
    fireEvent.click(document.body);
    await listGone();
  });

  const addOne = (onClick = () => {}) => (
    <button type="button" onClick={onClick}>
      Add one
    </button>
  );
  const addButton = () => screen.queryByRole("button", { name: "Add one" });

  it("opens on the footer alone when there are no options, by key, mouse and touch", async () => {
    const add = vi.fn();
    setup(null, { options: [], footer: addOne(add) });
    fireEvent.keyDown(trigger(), { key: "Enter" });
    await waitFor(() => expect(document.activeElement).toBe(addButton()));
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.click(addButton() as HTMLElement);
    expect(add).toHaveBeenCalledOnce();
    await waitFor(() => expect(addButton()).toBeNull());

    fireEvent.pointerDown(trigger(), { pointerType: "mouse", button: 0 });
    await waitFor(() => expect(addButton()).not.toBeNull());
    fireEvent.pointerDown(trigger(), { pointerType: "mouse", button: 0 });
    await waitFor(() => expect(addButton()).toBeNull());

    fireEvent.pointerDown(trigger(), { pointerType: "touch", button: 0 });
    expect(addButton()).toBeNull();
    fireEvent.click(trigger());
    await waitFor(() => expect(addButton()).not.toBeNull());
  });

  it("stays closed when there are no options and no footer", async () => {
    setup(null, { options: [] });
    fireEvent.keyDown(trigger(), { key: "Enter" });
    await Promise.resolve();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("moves to the footer when the last option leaves the open list", async () => {
    const [options, setOptions] = createSignal(OPTIONS);
    render(() => (
      <Picker
        label="Scenario"
        options={options()}
        picked={null}
        onPick={() => {}}
        footer={addOne()}
      />
    ));
    await open();
    setOptions([]);
    await waitFor(() => expect(document.activeElement).toBe(addButton()));
  });

  it("closes when its trigger scrolls out of view, and not before", async () => {
    const seen: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(report: IntersectionObserverCallback) {
          seen.push(report);
        }
        observe() {}
        disconnect() {}
      },
    );
    const report = (isIntersecting: boolean) =>
      seen[0]([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    try {
      setup("base");
      await open();
      report(true);
      expect(trigger().getAttribute("aria-expanded")).toBe("true");
      report(false);
      await listGone();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("tells a pick by pointer from keyboard focus", async () => {
    setup("base");
    fireEvent.pointerDown(trigger(), { pointerType: "mouse", button: 0 });
    await screen.findByRole("listbox");
    fireEvent.click(document.body);
    await listGone();
    expect(trigger().hasAttribute("data-pointer")).toBe(true);
    fireEvent.keyUp(trigger(), { key: "Tab" });
    expect(trigger().hasAttribute("data-pointer")).toBe(false);
  });
});

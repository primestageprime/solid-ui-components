import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils/fakeSizer";
import { ChangesToolbar, type MutationToolbarChange } from "./MutationToolbar";

// jsdom has no layout. Every box is 0 wide but the bar's box, 100px a chip, and
// the row, which each test sets.
const CHIP = 100;
let rowWidth = 0;
let sizer: FakeSizer;

beforeEach(() => {
  sizer = installFakeSizer();
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute("data-chart-title-row") ? rowWidth : 0;
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const bar = this.querySelector(":scope > [role=radiogroup]");
    const width = bar ? bar.querySelectorAll("[role=radio]").length * CHIP : 0;
    return new DOMRect(0, 0, width, 28);
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  sizer.restore();
});

const CHANGES: readonly MutationToolbarChange[] = [
  { id: "june", label: "2027-06-02" },
  { id: "sept", label: "2027-09-01" },
  { id: "hire", label: "Hire", removable: false },
];

const mount = () => {
  const [changes, setChanges] = createSignal(CHANGES);
  const onSelect = vi.fn();
  const onRemove = vi.fn((id: string) => setChanges(changes().filter((c) => c.id !== id)));
  render(() => (
    <ChangesToolbar
      title="Changes"
      changes={changes()}
      selected="june"
      onSelect={onSelect}
      onRemove={onRemove}
      onAdd={() => {}}
    />
  ));
  return { onSelect, onRemove, setChanges };
};

const bar = () => screen.queryByRole("radiogroup", { name: "Change being edited" });
const trigger = () => document.querySelector<HTMLElement>(".sui-picker__trigger");
const openList = () => {
  const el = trigger() as HTMLElement;
  fireEvent.pointerDown(el, { button: 0, pointerType: "mouse" });
  fireEvent.click(el);
};

describe("the change chips fold by the room they have", () => {
  it("shows every chip when they fit exactly", () => {
    rowWidth = 300;
    mount();
    expect(bar()).not.toBeNull();
    expect(trigger()).toBeNull();
  });

  it("shows one list when they do not, with the picked change's name", () => {
    rowWidth = 299;
    mount();
    expect(bar()).toBeNull();
    expect(trigger()?.querySelector(".sui-picker__fit > :not([data-sizer])")?.textContent).toBe("2027-06-02");
  });

  it("folds and unfolds as the row resizes", async () => {
    rowWidth = 300;
    mount();
    rowWidth = 200;
    await sizer.resizeAll({ width: 200, height: 30 });
    expect(trigger()).not.toBeNull();
    rowWidth = 300;
    await sizer.resizeAll({ width: 300, height: 30 });
    expect(bar()).not.toBeNull();
  });

  it("folds when a change is added and the chips no longer fit", () => {
    rowWidth = 300;
    const { setChanges } = mount();
    setChanges([...CHANGES, { id: "nov", label: "2027-11-01" }]);
    expect(trigger()).not.toBeNull();
  });
});

describe("the folded list", () => {
  it("picks a change", async () => {
    rowWidth = 150;
    const { onSelect } = mount();
    openList();
    const option = await screen.findByRole("option", { name: "2027-09-01" });
    fireEvent.pointerDown(option, { button: 0, pointerType: "mouse" });
    fireEvent.pointerUp(option, { button: 0, pointerType: "mouse" });
    expect(onSelect).toHaveBeenCalledWith("sept");
  });

  it("removes a change from its own row, picks nothing and stays open", async () => {
    rowWidth = 150;
    const { onSelect, onRemove } = mount();
    openList();
    fireEvent.click(await screen.findByRole("button", { name: "Remove 2027-09-01" }));
    expect(onRemove).toHaveBeenCalledWith("sept");
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.queryByRole("option", { name: "2027-09-01" })).toBeNull();
    expect(screen.queryByRole("option", { name: "2027-06-02" })).not.toBeNull();
  });

  it("draws no × for a change that can't be removed", async () => {
    rowWidth = 150;
    mount();
    openList();
    await screen.findByRole("option", { name: "Hire" });
    expect(screen.queryByRole("button", { name: "Remove Hire" })).toBeNull();
  });
});

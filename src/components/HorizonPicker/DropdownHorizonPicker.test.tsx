import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import {
  DropdownHorizonPicker,
  type DropdownHorizonPickerDataProps,
  createDropdownHorizonPicker,
} from "./index";
import { HORIZONS, horizonChoices, horizonDays, horizonId } from "./horizons";

const shown = (trigger: HTMLElement) => trigger.querySelector("[id$=value]")?.textContent;
const open = async (trigger: HTMLElement) => {
  fireEvent.keyDown(trigger, { key: "Enter" });
  await screen.findByRole("listbox");
};

describe("the shared horizons", () => {
  it("turns every length into an id and back", () => {
    const ids = horizonChoices(HORIZONS.options).map((c) => c.id);
    expect(ids).toEqual(HORIZONS.options.map((o) => horizonId(o.days)));
    expect(ids.map((id) => horizonDays(HORIZONS.options, id))).toEqual([91, 182, 365, 730]);
    expect(horizonDays(HORIZONS.options, "7")).toBeUndefined();
  });
});

describe("DropdownHorizonPicker", () => {
  it("is named Horizon, shows the value, and draws no caption", () => {
    render(() => <DropdownHorizonPicker value={365} onChange={() => {}} />);
    const trigger = screen.getByRole("button", { name: /Horizon/ });
    expect(shown(trigger)).toBe("1y");
    expect(document.body.textContent).not.toContain("Horizon");
  });

  it("offers 3m, 6m, 1y and 2y, with the value selected", async () => {
    render(() => <DropdownHorizonPicker value={365} onChange={() => {}} />);
    await open(screen.getByRole("button", { name: /Horizon/ }));
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["3m", "6m", "1y", "2y"]);
    expect(options.map((o) => o.getAttribute("aria-selected"))).toEqual([
      "false",
      "false",
      "true",
      "false",
    ]);
  });

  it("emits the chosen horizon in days", async () => {
    const onChange = vi.fn();
    render(() => <DropdownHorizonPicker value={365} onChange={onChange} />);
    await open(screen.getByRole("button", { name: /Horizon/ }));
    fireEvent.keyDown(screen.getByRole("option", { name: "2y" }), { key: "Enter" });
    expect(onChange.mock.calls).toEqual([[730]]);
  });

  it("keeps room for its options only, not for Picker's own placeholder", () => {
    render(() => <DropdownHorizonPicker value={91} onChange={() => {}} />);
    const names = [...document.querySelectorAll("[data-sizer]")].map((n) => n.textContent);
    expect(new Set(names)).toEqual(new Set(["3m", "6m", "1y", "2y", ""]));
  });

  it("takes no onHoverChange", () => {
    // @ts-expect-error a touch screen has no hover
    const props: DropdownHorizonPickerDataProps = { value: 7, onChange: () => {}, onHoverChange: () => {} };
    expect(props.value).toBe(7);
  });

  it("createDropdownHorizonPicker locks other words and lengths", () => {
    const WeekPicker = createDropdownHorizonPicker({
      label: "Look ahead",
      options: [
        { days: 7, label: "1w" },
        { days: 14, label: "2w" },
      ],
    });
    render(() => <WeekPicker value={14} onChange={() => {}} />);
    expect(shown(screen.getByRole("button", { name: /Look ahead/ }))).toBe("2w");
  });
});

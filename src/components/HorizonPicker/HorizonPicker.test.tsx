import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { HorizonPicker, createHorizonPicker } from "./HorizonPicker";

describe("HorizonPicker", () => {
  it("states the label, then 3m, 6m, 1y and 2y, with the value selected", () => {
    const { container, getByRole } = render(() => (
      <HorizonPicker value={365} onChange={() => {}} />
    ));
    expect(container.textContent).toBe("Horizon3m6m1y2y");
    expect(getByRole("radiogroup", { name: "Horizon" })).toBeTruthy();
    expect(getByRole("radio", { name: "1y" }).getAttribute("aria-checked")).toBe("true");
  });

  it("emits the chosen horizon in days", () => {
    const onChange = vi.fn();
    const { getByRole } = render(() => <HorizonPicker value={365} onChange={onChange} />);
    fireEvent.click(getByRole("radio", { name: "2y" }));
    expect(onChange.mock.calls).toEqual([[730]]);
  });

  it("reports hover on the buttons, and ends it when the picker unmounts", () => {
    const onHoverChange = vi.fn();
    const { getByRole, unmount } = render(() => (
      <HorizonPicker value={365} onChange={() => {}} onHoverChange={onHoverChange} />
    ));
    const buttons = getByRole("radiogroup");
    fireEvent.pointerEnter(buttons);
    fireEvent.pointerLeave(buttons);
    fireEvent.pointerEnter(buttons);
    unmount();
    expect(onHoverChange.mock.calls).toEqual([[true], [false], [true], [false]]);
  });

  it("createHorizonPicker locks other words and lengths", () => {
    const WeekPicker = createHorizonPicker({
      label: "Look ahead",
      options: [
        { days: 7, label: "1w" },
        { days: 14, label: "2w" },
      ],
    });
    const { container } = render(() => <WeekPicker value={7} onChange={() => {}} />);
    expect(container.textContent).toBe("Look ahead1w2w");
  });
});

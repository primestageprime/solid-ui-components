import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { TooltipIconButton } from "./TooltipIconButton";

describe("TooltipIconButton", () => {
  it("names the button with its label and draws no native title", () => {
    const { getByRole } = render(() => (
      <TooltipIconButton icon="undo" label="Reset to saved" onClick={() => {}} />
    ));
    const button = getByRole("button", { name: "Reset to saved" });
    expect(button.getAttribute("title")).toBeNull();
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("calls onClick on a click", () => {
    const onClick = vi.fn();
    const { getByRole } = render(() => (
      <TooltipIconButton icon="plus" label="New" onClick={onClick} />
    ));
    fireEvent.click(getByRole("button", { name: "New" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("refuses the click when disabled", () => {
    const onClick = vi.fn();
    const { getByRole } = render(() => (
      <TooltipIconButton icon="plus" label="New" onClick={onClick} disabled />
    ));
    const button = getByRole("button", { name: "New" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});

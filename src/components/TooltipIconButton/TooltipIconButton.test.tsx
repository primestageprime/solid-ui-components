import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { BarCountButton, RowDeleteButton, TooltipIconButton } from "./TooltipIconButton";

describe("TooltipIconButton", () => {
  it("says whether it is on, only when it stays on or off", () => {
    const { getByRole } = render(() => (
      <>
        <TooltipIconButton icon="filter" label="Only" pressed={false} onClick={() => {}} />
        <TooltipIconButton icon="plus" label="New" onClick={() => {}} />
      </>
    ));
    const at = (name: string) =>
      getByRole("button", { name }).getAttribute("aria-pressed");
    expect(at("Only")).toBe("false");
    expect(at("New")).toBeNull();
  });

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

describe("RowDeleteButton", () => {
  it("carries the shared delete mark, and deletes on a click", () => {
    const onClick = vi.fn();
    const { getByRole } = render(() => (
      <RowDeleteButton label="Delete Rotor" onClick={onClick} />
    ));
    const button = getByRole("button", { name: "Delete Rotor" });
    expect(button.classList.contains("sui-delete-mark")).toBe(true);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("BarCountButton", () => {
  const setup = (count: number, running?: boolean) => {
    const { getByRole } = render(() => (
      <BarCountButton icon="hourglass" label="Job Queue" count={count} running={running} onClick={() => {}} />
    ));
    const button = getByRole("button");
    return { name: button.getAttribute("aria-label"), badge: button.querySelector(".sui-bar-badge") };
  };
  const pulses = (badge: Element | null) =>
    badge?.classList.contains("sui-bar-badge--running");

  it("says and draws the count, and pulses while work is running", () => {
    const { name, badge } = setup(2, true);
    expect(name).toBe("Job Queue (2 running)");
    expect(badge?.textContent).toMatch(/2/);
    expect(pulses(badge)).toBe(true);
  });

  it("does not pulse when nothing is running", () => {
    const { name, badge } = setup(2);
    expect(name).toBe("Job Queue (2)");
    expect(pulses(badge)).toBe(false);
  });

  it("draws no badge for 0", () => {
    expect(setup(0, true)).toEqual({ name: "Job Queue", badge: null });
  });
});

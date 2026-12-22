import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { AccountRow, type AccountRowProps } from "./AccountRow";

const draw = (more: Partial<AccountRowProps> = {}) =>
  render(() => (
    <AccountRow name="Harbor Checking" kind="Cash" origin="QuickBooks" balanceCents={-123_400} {...more} />
  ));
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
/** The step that is out is `inert`. jsdom keeps that as a property only. */
const out = (el: HTMLElement | null): boolean =>
  el !== null && ((el as HTMLElement & { inert?: boolean }).inert === true || out(el.parentElement));
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);

describe("AccountRow", () => {
  it("states the account, and has no control when nobody can change it", () => {
    draw({ bank: { cents: 120_000, asOf: "Oct 20, 2026" } });
    const row = screen.getByRole("group", { name: "Harbor Checking" });
    expect(row.textContent).toContain("Cash · QuickBooks");
    expect(row.textContent).toContain("-$1,234.00");
    expect(row.textContent).toContain("Bank: $1,200.00 as of Oct 20, 2026");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens the account, and puts no button inside another", () => {
    const onEdit = vi.fn();
    const { container } = draw({ onEdit, selected: true, onDelete: vi.fn() });
    expect(button("Edit Harbor Checking").getAttribute("aria-current")).toBe("true");
    fireEvent.click(button("Edit Harbor Checking"));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(container.querySelector("button button, [role=button] button")).toBeNull();
    fireEvent.click(button("Delete Harbor Checking"));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("asks before it deletes, and Keep or Escape steps back", () => {
    const onDelete = vi.fn();
    draw({ onDelete });
    const remove = button("Delete Harbor Checking");
    expect(out(button("Delete Harbor Checking now"))).toBe(true);
    fireEvent.click(remove);
    expect(out(remove)).toBe(true);
    expect(document.activeElement).toBe(button("Keep Harbor Checking"));
    fireEvent.click(button("Keep Harbor Checking"));
    expect(document.activeElement).toBe(remove);
    fireEvent.click(remove);
    fireEvent.keyDown(button("Keep Harbor Checking"), { key: "Escape" });
    expect(out(remove)).toBe(false);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("deletes once, and stays busy after done", async () => {
    const onDelete = vi.fn(async (): Promise<SubmitOutcome> => ({ kind: "done" }));
    draw({ onDelete });
    fireEvent.click(button("Delete Harbor Checking"));
    fireEvent.click(button("Delete Harbor Checking now"));
    fireEvent.click(button("Delete Harbor Checking now"));
    await settle();
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(button("Delete Harbor Checking now").getAttribute("aria-busy")).toBe("true");
  });

  it("says a refusal, and goes back to the first step", async () => {
    draw({ onDelete: async () => ({ kind: "refused", reason: "Scenario 14 uses it." }) });
    fireEvent.click(button("Delete Harbor Checking"));
    fireEvent.click(button("Delete Harbor Checking now"));
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("Scenario 14 uses it.");
    expect(document.activeElement).toBe(button("Delete Harbor Checking"));
  });
});

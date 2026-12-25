import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { EntryLine, EntryRow } from "./index";

afterEach(cleanup);

it("reads: kind, name, end, lines, summary, ask", () => {
  const { container } = render(() => (
    <EntryRow
      kind={{ label: "Expense", variant: "error" }}
      name="Rent"
      end={<b>$2</b>}
      summary="Monthly"
      ask="Set it"
    >
      <EntryLine label="2025" />
    </EntryRow>
  ));
  expect(container.textContent).toBe("ExpenseRent$22025MonthlySet it");
  expect(container.querySelector("button")).toBeNull();
});

it("a line that opens keeps its click and its keys from the row under it", () => {
  const onOpen = vi.fn();
  const row = vi.fn();
  const { container, getByRole } = render(() => (
    <EntryRow name="Rent">
      <EntryLine label="2025" onOpen={onOpen} data-period-open="x" />
    </EntryRow>
  ));
  container.addEventListener("click", row);
  container.addEventListener("keydown", row);
  const button = getByRole("button", { name: "2025" });
  expect(button.getAttribute("data-period-open")).toBe("x");
  fireEvent.click(button);
  fireEvent.keyDown(button, { key: "Enter" });
  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(row).not.toHaveBeenCalled();
});

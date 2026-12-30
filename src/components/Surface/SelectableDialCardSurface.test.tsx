// ============================================
// SelectableDialCardSurface + CardSelectButton — a role card the reader
// selects with a press anywhere on it (the approved payroll prototype, owner
// 2026-12-02).
// ============================================
import { fireEvent, render } from "@solidjs/testing-library";
import { attrValue } from "../../internal/solid-compat";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { CardSelectButton } from "../Button";
import { SelectableDialCardSurface } from "./variants";

describe("SelectableDialCardSurface", () => {
  it("toggles its selection from the cover button and shows it as active", () => {
    const [selected, setSelected] = createSignal(false);
    const { container, getByRole } = render(() => (
      <SelectableDialCardSurface active={selected()} data-pass-through="">
        <CardSelectButton
          aria-pressed={attrValue(selected())}
          aria-label={attrValue(selected() ? "Deselect Ana" : "Select Ana")}
          onClick={() => setSelected(!selected())}
        />
      </SelectableDialCardSurface>
    ));
    const card = container.firstElementChild;
    expect(card?.classList.contains("surface--active")).toBe(false);
    fireEvent.click(getByRole("button", { name: "Select Ana" }));
    expect(card?.classList.contains("surface--active")).toBe(true);
    expect(
      getByRole("button", { name: "Deselect Ana" }).getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");
  });
});

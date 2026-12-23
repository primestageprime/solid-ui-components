import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { type Outcome, OutcomeCards } from "./index";

const outcome = (id: string, more: Partial<Outcome> = {}): Outcome => ({
  id,
  name: `Plan ${id}`,
  color: "red",
  balancesCents: [100_000, 1_250_000],
  runsOut: null,
  ...more,
});
const card = (name: RegExp) => screen.getByRole("button", { name });

describe("OutcomeCards", () => {
  it("shows the last balance, and whether the cash lasts", () => {
    render(() => (
      <OutcomeCards
        outcomes={[
          outcome("a"),
          outcome("b", { runsOut: new Date("2027-03-04T00:00:00Z") }),
        ]}
        onPress={() => {}}
      />
    ));
    expect(card(/Plan a/).textContent).toContain("Solvent");
    expect(card(/Plan a/).textContent).toContain("$12.5K");
    expect(card(/Plan b/).textContent).toContain("2027-03-04");
    expect(card(/Plan b/).textContent).not.toContain("Solvent");
  });

  it("fades the cards without a place only while one is held", () => {
    const [held, setHeld] = createSignal(false);
    render(() => (
      <OutcomeCards
        outcomes={[
          outcome("a", { place: { side: "primary", held: held() } }),
          outcome("b"),
        ]}
        onPress={() => {}}
      />
    ));
    const faded = () =>
      card(/Plan b/).classList.contains("sui-entity-card--muted");
    expect(card(/Plan a/).textContent).toContain("Primary");
    expect(card(/Plan a/).getAttribute("aria-pressed")).toBe("false");
    expect(faded()).toBe(false);
    setHeld(true);
    expect(card(/Plan a/).getAttribute("aria-pressed")).toBe("true");
    expect(faded()).toBe(true);
  });

  it("reports a press, and the card under the pointer or with the keyboard", () => {
    const onPress = vi.fn();
    const onHover = vi.fn();
    render(() => (
      <OutcomeCards
        outcomes={[outcome("a")]}
        onPress={onPress}
        onHover={onHover}
      />
    ));
    fireEvent.click(card(/Plan a/));
    expect(onPress).toHaveBeenCalledWith("a");
    fireEvent.focusIn(card(/Plan a/));
    expect(onHover).toHaveBeenLastCalledWith("a");
    fireEvent.focusOut(card(/Plan a/));
    expect(onHover).toHaveBeenLastCalledWith(null);
  });
});

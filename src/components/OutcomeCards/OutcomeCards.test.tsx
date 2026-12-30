import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { cardMoney, cardMonthly } from "./cardMoney";
import {
  type Outcome,
  OutcomeCards,
  type OutcomeFigures,
  placeAmong,
} from "./index";

const outcome = (id: string, more: Partial<OutcomeFigures> = {}): Outcome => ({
  kind: "figures",
  id,
  name: `Plan ${id}`,
  color: "red",
  balancesCents: [100_000, 1_250_000],
  monthlyCents: 2_320_000,
  runsOut: null,
  ...more,
});
const card = (name: RegExp) => screen.getByRole("button", { name });

describe("cardMoney", () => {
  it("writes short figures, with a sign on every change", () => {
    expect(
      [0, 1_250_000, -350_000, 70_760_000, 99_996_000, 123_000_000].map(
        cardMoney,
      ),
    ).toEqual(["$0k", "$12.5k", "−$3.5k", "$708k", "$1M", "$1.23M"]);
    expect([400_000, 0, -350_000].map(cardMonthly)).toEqual([
      "+$4k/mo",
      "$0k/mo",
      "−$3.5k/mo",
    ]);
  });
});

describe("OutcomeCards", () => {
  it("keeps a lone card one column wide", () => {
    const { container } = render(() => (
      <OutcomeCards outcomes={[outcome("a")]} onPress={() => {}} />
    ));
    expect(container.firstElementChild!.getAttribute("style")).toContain(
      "auto-fill",
    );
  });

  it("shows the last balance, the change a month, and whether the cash lasts", () => {
    render(() => (
      <OutcomeCards
        outcomes={[outcome("a"), outcome("b", { runsOut: "2027-03-04" })]}
        onPress={() => {}}
      />
    ));
    expect(card(/Plan a/).textContent).toContain("Solvent");
    expect(card(/Plan a/).textContent).toContain("$12.5k");
    expect(card(/Plan a/).textContent).toContain("+$23.2k/mo");
    expect(card(/Plan b/).textContent).toContain("2027-03-04");
    expect(card(/Plan b/).textContent).not.toContain("Solvent");
  });

  it("shows no figure for a forecast that is loading or didn't come out", () => {
    const base = (id: string) => ({ id, name: `Plan ${id}`, color: "red" });
    const { container } = render(() => (
      <OutcomeCards
        outcomes={[
          { kind: "loading", ...base("a") },
          { kind: "failed", ...base("b"), reasons: ["No price.", "No day."] },
        ]}
        onPress={() => {}}
      />
    ));
    expect(card(/Plan a/).textContent).toBe("Plan aLoading");
    expect(card(/Plan b/).textContent).toBe("Plan bNo resultNo price.No day.");
    expect(container.querySelector(".sui-trend-sparkline__line")).toBeNull();
  });

  it("carries the id of the calculation, on the cards that have one", () => {
    const { container } = render(() => (
      <OutcomeCards
        outcomes={[outcome("a", { foldId: "f1:abc" }), outcome("b")]}
        onPress={() => {}}
      />
    ));
    const marked = [...container.querySelectorAll("[data-fold-id]")];
    expect(marked.map((el) => el.getAttribute("data-fold-id"))).toEqual([
      "f1:abc",
    ]);
    expect(marked[0]?.contains(card(/Plan a/))).toBe(true);
  });

  it("fades the cards without a place only while one is held", () => {
    const [held, setHeld] = createSignal(false);
    render(() => (
      <OutcomeCards
        outcomes={[
          outcome("a", { place: { side: "primary", held: held() } }),
          outcome("b"),
          {
            kind: "failed",
            id: "c",
            name: "Plan c",
            color: "red",
            reasons: ["No price."],
          },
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
    // Its reasons stay easy to read.
    expect(card(/Plan c/).classList.contains("sui-entity-card--muted")).toBe(
      false,
    );
  });

  it("shows a side only for a pair, and a card that is selected in any number", () => {
    const [selected, setSelected] = createSignal<readonly string[]>(["a"]);
    render(() => (
      <OutcomeCards
        outcomes={["a", "b", "c"].map((id) =>
          outcome(id, { place: placeAmong(selected(), id) }),
        )}
        onPress={() => {}}
      />
    ));
    const states = () =>
      [/Plan a/, /Plan b/, /Plan c/].map((name) => [
        card(name).getAttribute("aria-pressed"),
        card(name).textContent?.match(/Primary|Secondary/)?.[0],
      ]);
    expect(states()).toEqual([
      ["true", undefined],
      ["false", undefined],
      ["false", undefined],
    ]);
    setSelected(["b", "a"]);
    expect(states()).toEqual([
      ["true", "Secondary"],
      ["true", "Primary"],
      ["false", undefined],
    ]);
    setSelected(["b", "a", "c"]);
    expect(states()).toEqual([
      ["true", undefined],
      ["true", undefined],
      ["true", undefined],
    ]);
  });

  it("keeps the card with the keyboard when the page passes a new list", () => {
    const list = (cents: number) => [
      outcome("a"),
      outcome("b", { balancesCents: [0, cents], monthlyCents: cents }),
    ];
    const [outcomes, setOutcomes] = createSignal(list(100_000));
    render(() => <OutcomeCards outcomes={outcomes()} onPress={() => {}} />);
    const b = card(/Plan b/);
    b.focus();
    setOutcomes(list(70_800_000));
    expect(document.activeElement).toBe(b);
    expect(b.textContent).toContain("+$708k/mo$708k");
    // Another order, and one card less.
    setOutcomes(list(100_000).slice(1));
    expect(card(/Plan b/)).toBe(b);
    expect(screen.queryByRole("button", { name: /Plan a/ })).toBeNull();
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

  it("lights the card of litId, also a faded one, and keeps the same element", () => {
    const [lit, setLit] = createSignal<string | null>(null);
    render(() => (
      <OutcomeCards
        outcomes={[{ ...outcome("a"), place: "selected" }, outcome("b")]}
        onPress={() => {}}
        litId={lit()}
      />
    ));
    const b = card(/Plan b/);
    expect(document.querySelector(".sui-entity-card--lit")).toBeNull();
    setLit("b");
    expect(card(/Plan b/)).toBe(b);
    expect([...document.querySelectorAll(".sui-entity-card--lit")]).toEqual([b]);
    setLit("not on the page");
    expect(document.querySelector(".sui-entity-card--lit")).toBeNull();
  });
});

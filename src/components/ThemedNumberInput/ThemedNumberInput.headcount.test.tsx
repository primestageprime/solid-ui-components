// ============================================
// ThemedNumberInput `look="headcount"` and the `HeadCountInput` variant (the
// approved payroll prototype, owner 2026-12-02).
// ============================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { HeadCountInput } from "../CurrencyInput";
import { STRIP_COUNT_ROW } from "../MutationSliders/stripRows";
import { ThemedNumberInput } from "./ThemedNumberInput";

describe("ThemedNumberInput headcount look", () => {
  it("marks a lone 1 so it can hide until hover", () => {
    const [heads, setHeads] = createSignal<number | undefined>(1);
    const { container } = render(() => (
      <HeadCountInput
        name="heads"
        aria-label="Heads"
        value={heads}
        onChange={setHeads}
      />
    ));
    const root = container.querySelector(".sui-number-input");
    expect(root?.classList.contains("sui-number-input--headcount")).toBe(true);
    expect(root?.hasAttribute("data-lone")).toBe(true);
    setHeads(3);
    expect(root?.hasAttribute("data-lone")).toBe(false);
  });

  it("keeps the framed field without the look", () => {
    const { container } = render(() => (
      <ThemedNumberInput name="n" value={() => 1} />
    ));
    const root = container.querySelector(".sui-number-input");
    expect(root?.classList.contains("sui-number-input--headcount")).toBe(false);
    expect(root?.hasAttribute("data-lone")).toBe(false);
  });
});

describe("HeadCountInput height (Peter, 2026-12-02)", () => {
  it("is as tall as the strip's head-count row, at least 1rem", () => {
    const css = readFileSync(
      join(__dirname, "ThemedNumberInput.css"),
      "utf8",
    );
    const rule = css.slice(
      css.indexOf(".sui-number-input--headcount .sui-number-input__group {"),
    );
    const height = Number(/height: (\d+)px;/.exec(rule)?.[1]);
    expect(height).toBe(STRIP_COUNT_ROW);
    expect(height).toBeGreaterThanOrEqual(16);
    // The ▲▼ draw at the stepper's own size: no rule shrinks their chevrons.
    expect(css).not.toMatch(/--headcount \.sui-number-input__trigger svg/);
  });
});

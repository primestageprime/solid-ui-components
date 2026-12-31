// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { M3_THEMES } from "../m3/specs";
import { THEMES } from "../manifest";
import { HUD_TREATMENT, LEGACY_TREATMENT, TREATMENT_TOKENS, m3Treatment, type Treatment } from "../treatment";

// Every theme states the whole treatment, with the values of its record: the
// generated M3 themes m3Treatment of their shape, HUD its own HUD_TREATMENT, every other
// hand-written theme LEGACY_TREATMENT (today's look). A hand edit that drifts from the record fails here.
const themeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const expected = (id: string): Treatment => {
  const m3 = M3_THEMES.find((t) => t.id === id);
  return m3 ? m3Treatment(m3.shape) : id === "hud" ? HUD_TREATMENT : LEGACY_TREATMENT;
};
const declared = (css: string, token: string): string | undefined =>
  css.match(new RegExp(`${token}\\s*:\\s*([^;]+);`))?.[1]?.trim();

for (const id of Object.keys(THEMES)) {
  describe(`treatment: ${id}`, () => {
    const css = readFileSync(resolve(themeDir, `${id}.css`), "utf8");
    for (const token of TREATMENT_TOKENS) {
      it(`declares ${token} as its record says`, () => {
        expect(declared(css, token)).toBe(expected(id)[token]);
      });
    }
  });
}

describe("a Material 3 shape", () => {
  const squarer = m3Treatment({ corner: 4, space: 8, control: 4, edge: "none", tableEdge: "line" });

  it("gives every card, panel, tray and table one corner", () => {
    expect(new Set([squarer["--sui-card-radius"], squarer["--sui-panel-radius"], squarer["--sui-tray-radius"], squarer["--sui-table-radius"]])).toEqual(new Set(["4px"]));
  });

  it("rounds an item by the card's corner less the gap, and never sharp in a round card", () => {
    const soft = m3Treatment({ corner: 20, space: 12, control: "pill", edge: "none", tableEdge: "none" });
    expect([soft["--sui-item-radius"], squarer["--sui-item-radius"]]).toEqual(["8px", "4px"]);
    expect(m3Treatment({ corner: 0, space: 8, control: 0, edge: "none", tableEdge: "none" })["--sui-item-radius"]).toBe("0px");
  });

  it("outlines tables apart from cards", () => {
    expect([squarer["--sui-card-line"], squarer["--sui-table-line"]]).toEqual(["transparent", "var(--sui-outline-variant)"]);
  });
});

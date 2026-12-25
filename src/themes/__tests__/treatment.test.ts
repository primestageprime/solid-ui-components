// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "../manifest";
import { HUD_TREATMENT, LEGACY_TREATMENT, M3_TREATMENT, TREATMENT_TOKENS, type Treatment } from "../treatment";

// Every theme states the whole treatment, with the values of its record: the
// generated M3 themes M3_TREATMENT, HUD its own HUD_TREATMENT, every other
// hand-written theme LEGACY_TREATMENT (today's look). A hand edit that drifts from the record fails here.
const themeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const expected = (id: string): Treatment =>
  id.startsWith("m3-") ? M3_TREATMENT : id === "hud" ? HUD_TREATMENT : LEGACY_TREATMENT;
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

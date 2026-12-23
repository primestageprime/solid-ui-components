// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { find } from "../../fn";
import { THEMES } from "../manifest";
import { generateTheme } from "../m3/generate";
import { M3_ROLE_TOKENS } from "../m3/roles";
import { M3_THEMES } from "../m3/specs";

// ============================================================================
// Generated M3 themes
// ============================================================================
// The checked-in `<id>.css` of every M3 record must equal what the record
// generates. `M3_WRITE=1` writes the files instead of checking them; that is
// the one way to change one (see specs.ts).
// ============================================================================

const themeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fileOf = (id: string) => resolve(themeDir, `${id}.css`);
const WRITE = process.env.M3_WRITE === "1";

describe.each(M3_THEMES)("M3 theme $id", (spec) => {
  const css = generateTheme(spec);
  if (WRITE) writeFileSync(fileOf(spec.id), css);

  it("the checked-in file is what its record generates", () => {
    expect(readFileSync(fileOf(spec.id), "utf8")).toBe(css);
  });

  it("is registered in the manifest with its record's mode", () => {
    const entry = find((t) => t.id === spec.id, Object.values(THEMES));
    expect(entry?.mode).toBe(spec.mode);
  });

  it.each(
    M3_ROLE_TOKENS,
  )("declares the role %s as a colour literal", (token) => {
    expect(css).toMatch(new RegExp(`\\n  ${token}: #[0-9a-f]{6};`));
  });

  it("is deterministic", () => {
    expect(generateTheme(spec)).toBe(css);
  });
});

describe.each(M3_THEMES)("monochrome scheme over $id", (spec) => {
  // Generating is itself the check on the tone clamp: light primary is tone 0,
  // so its hover step starts below 0.
  const css = generateTheme({ ...spec, scheme: "monochrome" });

  it.each(
    M3_ROLE_TOKENS.filter((token) => !token.includes("error")),
  )("declares the role %s as a pure grey", (token) => {
    expect(css).toMatch(new RegExp(`\\n  ${token}: #([0-9a-f]{2})\\1\\1;`));
  });

  it("keeps the error role coloured", () => {
    expect(css).not.toMatch(/\n {2}--sui-error: #([0-9a-f]{2})\1\1;/);
  });
});

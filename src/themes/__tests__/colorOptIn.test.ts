import { describe, expect, it } from "vitest";
import baselineCss from "../_baseline.css?raw";
import { SUI_COLOR_ATTR, colorOptIn, documentColor, setDocumentColor } from "../colorOptIn";
import { parseRules } from "./_cssRules";

const TONES = [
  "--sui-tone-accent",
  "--sui-tone-accent-dim",
  "--sui-tone-accent-wash",
  "--sui-tone-warning",
  "--sui-tone-danger",
  "--sui-tone-success",
];

describe("colorOptIn", () => {
  it("adds the attribute only when asked", () => {
    expect(colorOptIn(true)).toEqual({ [SUI_COLOR_ATTR]: "on" });
    expect(colorOptIn(false)).toEqual({});
    expect(colorOptIn(undefined)).toEqual({});
  });

  it("setDocumentColor toggles the attribute on <html>", () => {
    setDocumentColor(true);
    expect(document.documentElement.getAttribute(SUI_COLOR_ATTR)).toBe("on");
    expect(documentColor()).toBe(true);
    setDocumentColor(false);
    expect(document.documentElement.hasAttribute(SUI_COLOR_ATTR)).toBe(false);
    expect(documentColor()).toBe(false);
  });
});

describe("baseline tone tokens", () => {
  const rules = parseRules(baselineCss);
  const root = rules.find((r) => r.selector === ":root" && "--sui-tone-accent" in r.decls);
  const on = rules.find((r) => r.selector === `[${SUI_COLOR_ATTR}="on"]`);

  it("declares every tone token in both states", () => {
    expect(root).toBeDefined();
    expect(on).toBeDefined();
    for (const t of TONES) {
      expect(root?.decls[t], `${t} at rest`).toBeDefined();
      expect(on?.decls[t], `${t} coloured`).toBeDefined();
    }
  });

  it("rests on the text tokens (shades of the foreground hue) and colours from the brand tokens", () => {
    for (const t of TONES) {
      expect(root?.decls[t]).toMatch(/--sui-text-/);
      expect(root?.decls[t]).not.toMatch(/--sui-(accent|warning|danger|success)/);
    }
    expect(on?.decls["--sui-tone-accent"]).toBe("var(--sui-accent)");
    expect(on?.decls["--sui-tone-warning"]).toBe("var(--sui-warning)");
    expect(on?.decls["--sui-tone-danger"]).toBe("var(--sui-danger)");
    expect(on?.decls["--sui-tone-success"]).toBe("var(--sui-success)");
  });

  it("the coloured block follows :root so an attribute on <html> wins the tie", () => {
    expect((on?.order ?? -1) > (root?.order ?? Number.POSITIVE_INFINITY)).toBe(true);
  });
});

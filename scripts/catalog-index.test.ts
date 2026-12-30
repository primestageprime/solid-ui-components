import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain .mjs script, no types
import { buildIndex, buildVariantIndex } from "./catalog-index.mjs";

const records = [
  { name: "createText", kind: "factory", depth: 0, tags: ["shows:text"], summary: "Polymorphic text." },
  ...Array.from({ length: 8 }, (_, i) => ({
    name: `Label${i}`,
    kind: "variant",
    variantOf: { factory: "createText" },
    summary: `Label number ${i}. More text.`,
  })),
];

describe("catalog indexes", () => {
  it("the component index counts a factory's variants and names none", () => {
    expect(buildIndex(records)).toContain("variants: 8");
    expect(buildIndex(records)).not.toContain("Label7");
  });
  it("the variant index lists every variant by name with its factory", () => {
    const text = buildVariantIndex(records);
    expect(text).toContain("Label7 → createText — Label number 7.");
    expect(text.split("\n").filter((l) => l.includes("→ createText"))).toHaveLength(8);
  });

  it("leaves out a doc that only says a factory is one", () => {
    const factory = { name: "createCard", kind: "component", tags: [], depth: 1, summary: "Factory behind `Card`'s curried variants." };
    expect(buildIndex([factory])).not.toContain("Factory behind");
  });

  it("leaves out a doc that only repeats the depth", () => {
    const at = (name: string, summary: string) => ({ name, kind: "composite", depth: 2, tags: ["shows:card"], summary });
    const index = buildIndex([at("Plain", "Composite (Depth 2). Composes Row."), at("Told", "A card.")]);
    expect(index).toContain("\nPlain (2) card\n");
    expect(index).toContain("\nTold (2) card — A card.\n");
  });
});

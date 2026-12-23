// rowDelete.css — the one rule for a row's delete button. jsdom has no hover and
// no layout, so this pins what the source states and who uses it; the strengths
// are measured in a browser.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const read = (path: string): string => readFileSync(resolve(here, path), "utf8");

describe("rowDelete.css", () => {
  const css = read("rowDelete.css");

  it("is faint at rest and never hidden", () => {
    expect(css).toMatch(/--sui-delete-mark-opacity: 0\.4;/);
    expect(css).not.toMatch(/opacity: 0;|pointer-events|visibility|display/);
  });

  it("shows in full where there is no hover", () => {
    expect(css.split("@media (hover: none)")[1]).toMatch(
      /--sui-delete-mark-opacity: 1;/,
    );
  });

  it.each([
    "ActionListItem/ActionListItem.tsx",
    "Card/RemovableItemCard.tsx",
    "ContractTypeCard/ContractTypeCard.tsx",
    "EntityCard/EntityCard.tsx",
    "ManualProjection/ManualProjectionCenter.tsx",
    "MutableList/MutableList.tsx",
    "SlotCard/SlotCard.tsx",
  ])("%s marks its row and its button", (path) => {
    const source = read(`../../components/${path}`);
    expect(source).toContain("internal/style/rowDelete.css");
    expect(source).toContain("sui-delete-row");
    expect(source).toContain("sui-delete-mark");
  });
});

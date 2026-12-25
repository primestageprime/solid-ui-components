// touchTarget.css — the rule every small button shares. jsdom has no layout and
// no `pointer: coarse`, so this pins what the source states; the sizes are
// measured in a browser.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const read = (path: string): string => readFileSync(resolve(here, path), "utf8");

describe("touchTarget.css", () => {
  const css = read("touchTarget.css");

  it("states 44px once, and grows buttons on a coarse pointer only", () => {
    expect(css.match(/44px;/g)).toHaveLength(1);
    const [beforeMedia] = css.split("@media (pointer: coarse)");
    expect(beforeMedia).not.toMatch(/\.sui-btn::before/);
  });

  it.each([
    "../../components/Button/Button.tsx",
    "../../components/NotificationCenter/NotificationCenter.tsx",
    "../../components/PopoverMenu/PopoverMenu.tsx",
    "../../components/Picker/Picker.tsx",
  ])("is imported by %s", (path) => {
    expect(read(path)).toContain("internal/style/touchTarget.css");
  });
});

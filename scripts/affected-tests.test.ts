// @vitest-environment node
import { describe, expect, it } from "vitest";
import { fullRunTrigger, styleAreaTests } from "./affected-tests.mjs";

describe("fullRunTrigger", () => {
  const configs = ["package.json", "package-lock.json", "vite.config.ts", "vitest.config.ts", "tsconfig.dev.json", "src/test-setup.ts"];

  it("a config change runs the full suite in both tiers", () => {
    for (const f of configs) {
      expect(fullRunTrigger(["README.md", f])).toBe(f);
      expect(fullRunTrigger([f], "staging")).toBe(f);
    }
  });

  it("a theme or style change runs the full suite on a normal push only", () => {
    for (const f of ["src/themes/hud.css", "src/styles/reset.css"]) {
      expect(fullRunTrigger([f])).toBe(f);
      expect(fullRunTrigger([f], "staging")).toBeUndefined();
    }
  });

  it("a component change never does", () => {
    expect(fullRunTrigger(["src/components/Button/Button.tsx"])).toBeUndefined();
  });
});

describe("styleAreaTests", () => {
  const universe = ["src/themes/__tests__/contract.test.ts", "src/styles/a.test.ts", "src/components/Button/Button.test.tsx"];

  it("picks the tests of the changed area only", () => {
    expect(styleAreaTests(["src/themes/hud.css"], universe)).toEqual([universe[0]]);
    expect(styleAreaTests(["src/styles/reset.css"], universe)).toEqual([universe[1]]);
    expect(styleAreaTests(["src/components/Button/Button.css"], universe)).toEqual([]);
  });
});

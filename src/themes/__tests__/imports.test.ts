// @vitest-environment node
import { describe, expect, it } from "vitest";
import { splitImports } from "../imports";
import { THEMES } from "../manifest";

const FONT = '@import url("https://fonts.example/css2?family=A:wght@400;700&display=swap");';

describe("splitImports", () => {
  it("keeps a remote import apart, drops a relative one, and leaves the rules", () => {
    const css = `/* via the @import below */\n@import "./_baseline.css";\n${FONT}\n\n:root { --a: 1; }\n`;
    expect(splitImports(css)).toEqual({
      remote: [FONT],
      rules: "/* via the @import below */\n\n:root { --a: 1; }\n",
    });
  });

  it.each(Object.values(THEMES))("leaves no @import statement in $id", ({ css }) => {
    const { rules } = splitImports(css);
    expect(rules.replace(/\/\*[\s\S]*?\*\//g, "")).not.toContain("@import");
    expect(rules).toContain("--sui-accent:");
  });

  it("finds the web font of both Material 3 themes", () => {
    expect(splitImports(THEMES["m3-light"].css).remote).toHaveLength(1);
    expect(splitImports(THEMES["m3-dark"].css).remote).toHaveLength(1);
  });
});

import { describe, expect, it } from "vitest";
import {
  SECTIONS,
  composeUnreleased,
  parseFragmentName,
  withFragments,
} from "./changelog-fragments.mjs";

const frag = (slug: string, section: string, body: string) => ({
  file: `changelog.d/${slug}.${section.toLowerCase()}.md`,
  name: `${slug}.${section.toLowerCase()}.md`,
  slug,
  section,
  body,
});

const CHANGELOG = [
  "# Changelog",
  "",
  "## Unreleased",
  "",
  "## 0.280.0 — 2026-12-02",
  "",
  "### Added",
  "",
  "- `PopoverMenu` takes a footer.",
  "",
  "## 0.279.0 — 2026-12-02",
  "",
  "### Fixed",
  "",
  "- Something older.",
  "",
].join("\n");

describe("parseFragmentName", () => {
  it("reads the section out of the filename, case-insensitively", () => {
    expect(parseFragmentName("health-push-tier.changed.md")).toEqual({
      slug: "health-push-tier",
      section: "Changed",
    });
    expect(parseFragmentName("a.ADDED.md")).toEqual({ slug: "a", section: "Added" });
  });

  it("accepts a slug containing dots", () => {
    expect(parseFragmentName("fix.the.thing.fixed.md")?.slug).toBe("fix.the.thing");
  });

  it("rejects a section outside the closed vocabulary, rather than inventing a heading", () => {
    expect(parseFragmentName("a.tweaked.md")).toBeNull();
    expect(parseFragmentName("README.md")).toBeNull();
    expect(parseFragmentName("no-section.md")).toBeNull();
  });

  it("covers every Keep a Changelog section", () => {
    for (const s of SECTIONS)
      expect(parseFragmentName(`x.${s.toLowerCase()}.md`)?.section).toBe(s);
  });
});

describe("composeUnreleased", () => {
  it("groups by section in Keep a Changelog order, not filename order", () => {
    const body = composeUnreleased([
      frag("z", "Fixed", "- fixed z"),
      frag("a", "Added", "- added a"),
      frag("m", "Changed", "- changed m"),
    ]);
    expect(body.split("\n").filter((l) => l.startsWith("### "))).toEqual([
      "### Added",
      "### Changed",
      "### Fixed",
    ]);
  });

  it("puts two fragments of one section under a single heading", () => {
    const body = composeUnreleased([
      frag("one", "Changed", "- one"),
      frag("two", "Changed", "- two"),
    ]);
    expect(body.match(/### Changed/g)).toHaveLength(1);
    expect(body).toContain("- one\n- two");
  });

  it("merges a legacy inline body with the fragments, losing neither", () => {
    const legacy = "### Added\n\n- an entry written before fragments existed";
    const body = composeUnreleased([frag("new", "Added", "- a fragment")], legacy);
    expect(body.match(/### Added/g)).toHaveLength(1);
    expect(body).toContain("- an entry written before fragments existed");
    expect(body).toContain("- a fragment");
  });

  it("keeps un-headed legacy prose rather than discarding a human's note", () => {
    const body = composeUnreleased([frag("x", "Added", "- x")], "a bare note");
    expect(body.startsWith("a bare note")).toBe(true);
    expect(body).toContain("- x");
  });

  it("is empty for no fragments and no legacy body", () => {
    expect(composeUnreleased([])).toBe("");
  });
});

describe("withFragments", () => {
  it("fills `## Unreleased` and leaves every released section byte-identical", () => {
    const out = withFragments(CHANGELOG, [frag("a", "Added", "- a new thing")]);
    const released = (t: string) => t.slice(t.indexOf("## 0.280.0"));
    expect(released(out)).toBe(released(CHANGELOG));
    expect(out).toContain("## Unreleased\n\n### Added\n\n- a new thing");
  });

  it("returns the input unchanged when there is nothing pending", () => {
    expect(withFragments(CHANGELOG, [])).toBe(CHANGELOG);
  });

  it("keeps `Unreleased` parseable as a version token, which catalog.mjs relies on", () => {
    // scripts/catalog.mjs `changelogSectionsOf` splits on `^## ` and takes the
    // leading token as the version; `sinceOf` returns it as a new component's
    // `since`. Lose the heading and that field becomes null for every new
    // component.
    const out = withFragments(CHANGELOG, [frag("a", "Added", "- `NewThing` arrives.")]);
    const versions = out
      .split(/^## /m)
      .slice(1)
      .map((p) => p.split("\n")[0].split(/\s+—\s+/)[0].trim());
    expect(versions[0]).toBe("Unreleased");
    expect(versions).toEqual(["Unreleased", "0.280.0", "0.279.0"]);
    const unreleasedBody = out.slice(out.indexOf("## Unreleased"), out.indexOf("## 0.280.0"));
    expect(unreleasedBody).toContain("NewThing");
  });

  it("refuses a changelog with no Unreleased heading rather than guessing", () => {
    expect(() => withFragments("# Changelog\n\n## 1.0.0\n", [frag("a", "Added", "- a")])).toThrow(
      /no `## Unreleased` heading/,
    );
  });

  it("accepts the bracketed Keep a Changelog heading too", () => {
    const src = "# Changelog\n\n## [Unreleased]\n\n## 0.1.0 — 2026-01-01\n\n- old\n";
    expect(withFragments(src, [frag("a", "Added", "- a")])).toContain("### Added");
  });
});

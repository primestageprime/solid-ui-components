import { createSignal } from "solid-js";
import { render } from "@solidjs/testing-library";
import { describe, it, expect } from "vitest";
import { Icon, ICON_GROUPS, ICON_PATHS } from "./Icon";

describe("Icon download glyph", () => {
  it("renders an svg path for the download icon", () => {
    const { container } = render(() => <Icon name="download" />);
    const path = container.querySelector("svg path");
    expect(path).not.toBeNull();
    expect(path?.getAttribute("d")).toBeTruthy();
  });
});

// Payroll role cards (Thorcasting, 2026-11-30): split some heads off a group.
// A stem that forks into two open legs, drawn apart from `dependency`'s boxes.
describe("Icon split glyph", () => {
  it("renders in both variants, and is reachable from the gallery's actions group", () => {
    expect(ICON_GROUPS.actions).toContain("split");
    for (const variant of ["outline", "solid"] as const) {
      const { container } = render(() => (
        <Icon name="split" variant={variant} />
      ));
      const el = container.querySelector('[role="img"]');
      expect(el?.getAttribute("aria-label")).toBe("split");
      expect(el?.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    }
  });

  it("draws a fork with no boxes, apart from dependency", () => {
    for (const variant of ["outline", "solid"] as const) {
      expect(ICON_PATHS.split[variant]).toContain(
        "M8 2V6.5M8 6.5L4 10.5V14M8 6.5L12 10.5V14",
      );
      expect(ICON_PATHS.split[variant]).not.toContain("<rect");
    }
  });
});

describe("Icon bell glyph", () => {
  it("is registered in ICON_PATHS with outline + solid", () => {
    expect(ICON_PATHS.bell).toBeDefined();
    expect(ICON_PATHS.bell.outline).toContain("<path");
    expect(ICON_PATHS.bell.solid).toContain("<path");
  });
  it("renders a bell icon with the name as aria-label", () => {
    const { container } = render(() => <Icon name="bell" />);
    const el = container.querySelector('[role="img"]');
    expect(el?.getAttribute("aria-label")).toBe("bell");
    expect(el?.querySelector("svg")).toBeTruthy();
  });
});

// The gallery renders ICON_GROUPS, not ICON_PATHS, so an icon absent from every
// group exists in the API but is invisible on the teaching surface — nobody can
// discover it, and a reviewer comparing a new glyph against it cannot see it
// either. `edit` and `trash` shipped that way until 2026-07-27.
describe("ICON_GROUPS covers every icon", () => {
  const grouped = Object.values(ICON_GROUPS).flat() as string[];

  it("shows every ICON_PATHS entry in some group", () => {
    const ungrouped = Object.keys(ICON_PATHS).filter(
      (name) => !grouped.includes(name),
    );
    expect(ungrouped).toEqual([]);
  });

  it("lists no icon in two groups, and none twice", () => {
    expect(grouped.length).toBe(new Set(grouped).size);
  });

  it("lists no group entry that has no path", () => {
    const orphans = grouped.filter((name) => !(name in ICON_PATHS));
    expect(orphans).toEqual([]);
  });
});

// Two round-ish marks share the set, so each needs its own silhouette at 16px.
// `refresh` keeps TWO arrowheads and reads as a repeating cycle. `undo` draws
// no ring at all: an open hook with the head at its left end.
describe("Icon undo glyph", () => {
  it("is registered in ICON_PATHS with outline + solid", () => {
    expect(ICON_PATHS.undo).toBeDefined();
    expect(ICON_PATHS.undo.outline).toContain("<path");
    expect(ICON_PATHS.undo.solid).toContain("<path");
  });

  it("renders in both variants, and is reachable from the gallery's actions group", () => {
    expect(ICON_GROUPS.actions).toContain("undo");
    const variants = ["outline", "solid"] as const;
    variants.forEach((variant) => {
      const { container } = render(() => (
        <Icon name="undo" variant={variant} />
      ));
      const el = container.querySelector('[role="img"]');
      expect(el?.getAttribute("aria-label")).toBe("undo");
      expect(el?.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    });
  });

  // One arc command draws the hook's bend. A second would close the shape into
  // a ring, which is what `refresh` already owns.
  it("draws an open hook, not a ring", () => {
    const variants = ["outline", "solid"] as const;
    variants.forEach((variant) => {
      expect((ICON_PATHS.undo[variant].match(/A/g) ?? []).length).toBe(1);
      expect(ICON_PATHS.undo[variant]).not.toContain("<circle");
    });
  });
});

// `undo` must not redraw `refresh`. This locks the two arcs both variants
// carried before `undo` was added.
describe("Icon refresh glyph keeps its drawing", () => {
  const CYCLE =
    "M2.5 8a5.5 5.5 0 0 1 9.5-3.75V2M13.5 8a5.5 5.5 0 0 1-9.5 3.75V14";
  const HEADS = "M12 2v2.5h-2.5M4 14v-2.5h2.5";

  it("still draws two arcs and two heads in both variants", () => {
    const variants = ["outline", "solid"] as const;
    variants.forEach((variant) => {
      expect(ICON_PATHS.refresh[variant]).toContain(CYCLE);
      expect(ICON_PATHS.refresh[variant]).toContain(HEADS);
    });
  });
});

// A reader finds a gear by the teeth on its rim. Rays from a hub read as a sun.
describe("Icon gear glyph", () => {
  it("is registered in ICON_PATHS with outline + solid", () => {
    expect(ICON_PATHS.gear).toBeDefined();
    expect(ICON_PATHS.gear.outline).toContain("<path");
    expect(ICON_PATHS.gear.solid).toContain("<path");
  });

  it("renders in both variants, and is reachable from the gallery's ui group", () => {
    expect(ICON_GROUPS.ui).toContain("gear");
    const variants = ["outline", "solid"] as const;
    variants.forEach((variant) => {
      const { container } = render(() => (
        <Icon name="gear" variant={variant} />
      ));
      const el = container.querySelector('[role="img"]');
      expect(el?.getAttribute("aria-label")).toBe("gear");
      expect(el?.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    });
  });

  // The rim path repeats one tooth six times at 60° steps. Each repeat draws
  // two tip arcs' worth of commands, so the arc count is what proves the teeth
  // are on the rim and not rays leaving a hub.
  it("draws a toothed rim and a hub hole, not rays", () => {
    const countArcs = (svg: string) => (svg.match(/A/g) ?? []).length;
    expect(countArcs(ICON_PATHS.gear.outline)).toBe(12);
    expect(countArcs(ICON_PATHS.gear.solid)).toBe(12);
    expect(ICON_PATHS.gear.outline).toContain("<circle");
    expect(ICON_PATHS.gear.solid).toContain("<circle");
  });
});

// A Settings control draws a gear (owner, 2026-12-21: "The settings icon should
// look like a gear instead of a sun"). The sun has its own name, `light-mode`.
describe("Icon settings glyph", () => {
  it("draws the gear, and never the sun", () => {
    expect(ICON_PATHS.settings).toEqual(ICON_PATHS.gear);
    expect(ICON_PATHS.settings).not.toEqual(ICON_PATHS["light-mode"]);
  });
});

describe("Icon edit glyph", () => {
  it("renders, and is reachable from the gallery's actions group", () => {
    expect(ICON_GROUPS.actions).toContain("edit");
    const { container } = render(() => <Icon name="edit" />);
    const el = container.querySelector('[role="img"]');
    expect(el?.getAttribute("aria-label")).toBe("edit");
    expect(el?.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
  });
});

// `zoom-in` and `zoom-out` extend the `search` family: the same lens and the
// same handle, plus a mark inside the lens. The solid variant fills the lens
// and punches the mark out in the page background colour, which is how `search`
// draws its own hole.
describe("Icon zoom glyphs", () => {
  const names = ["zoom-in", "zoom-out"] as const;

  it("registers both names in the actions group", () => {
    const missing = names.filter(
      (name) => !(ICON_GROUPS.actions as readonly string[]).includes(name),
    );
    expect(missing).toEqual([]);
  });

  it("renders an svg in both variants", () => {
    const cases = names.flatMap((name) =>
      (["outline", "solid"] as const).map((variant) => ({ name, variant })),
    );
    cases.forEach(({ name, variant }) => {
      const { container } = render(() => (
        <Icon name={name} variant={variant} />
      ));
      const el = container.querySelector('[role="img"]');
      expect(el?.getAttribute("aria-label")).toBe(name);
      expect(el?.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    });
  });

  it("repeats the search lens and handle in the outline variant", () => {
    names.forEach((name) => {
      expect(ICON_PATHS[name].outline).toContain(
        `<circle cx="7" cy="7" r="4.5"`,
      );
      expect(ICON_PATHS[name].outline).toContain(`d="M10.5 10.5L14 14"`);
    });
  });

  it("knocks the mark out of a filled lens in the solid variant", () => {
    names.forEach((name) => {
      expect(ICON_PATHS[name].solid).toContain(
        `<circle cx="7" cy="7" r="5" fill="currentColor"/>`,
      );
      expect(ICON_PATHS[name].solid).toContain(`var(--sui-bg-primary)`);
    });
  });

  it("draws a cross for zoom-in and one bar for zoom-out", () => {
    expect(ICON_PATHS["zoom-in"].outline).toContain("M7 4.75V9.25M4.75 7H9.25");
    expect(ICON_PATHS["zoom-out"].outline).toContain(`d="M4.75 7H9.25"`);
    expect(ICON_PATHS["zoom-out"].outline).not.toContain("V9.25");
  });
});

// The chart frame's y-axis strategy (lock / arrows-up-down / fit) and the
// change sliders' link toggle (link), 2026-09-25.
describe("Icon chart-strategy and link glyphs", () => {
  const added = [
    "lock",
    "arrows-up-down",
    "arrow-up-right",
    "fit",
    "link",
    "fullscreen",
    "fullscreen-exit",
  ] as const;

  it("registers each in ICON_PATHS and in a gallery group", () => {
    const grouped: readonly string[] = Object.values(ICON_GROUPS).flat();
    added.forEach((name) => {
      expect(ICON_PATHS[name].outline).toContain("<");
      expect(ICON_PATHS[name].solid).toContain("<");
      expect(grouped).toContain(name);
    });
  });

  it("draws fit apart from expand and shrink", () => {
    expect(ICON_PATHS.fit.outline).not.toBe(ICON_PATHS.expand.outline);
    expect(ICON_PATHS.fit.outline).not.toBe(ICON_PATHS.shrink.outline);
  });

  // Fullscreen and windowed are corner brackets, never arrows: an inward
  // arrow means `fit` (shrink the y-axis), not "minimize the chart".
  it("draws fullscreen / fullscreen-exit as brackets, apart from each other", () => {
    expect(ICON_PATHS.fullscreen.outline).not.toBe(
      ICON_PATHS["fullscreen-exit"].outline,
    );
    expect(ICON_PATHS.fullscreen.outline).not.toBe(ICON_PATHS.shrink.outline);
    expect(ICON_PATHS["fullscreen-exit"].outline).not.toBe(ICON_PATHS.fit.outline);
  });

  it("renders each in both variants", () => {
    for (const name of added) {
      for (const variant of ["outline", "solid"] as const) {
        const { container } = render(() => <Icon name={name} variant={variant} />);
        expect(
          container.querySelector('[role="img"]')?.getAttribute("aria-label"),
        ).toBe(name);
      }
    }
  });
});

// The scheduler's unlocked state (contract-scheduler, 2026-09-29): an open
// shackle, so locked and unlocked read as one glyph in two states.
describe("Icon lock-open", () => {
  it("is registered beside lock, with the same body and a shackle swung open", () => {
    const grouped: readonly string[] = Object.values(ICON_GROUPS).flat();
    expect(grouped).toContain("lock-open");
    expect(ICON_PATHS["lock-open"].outline).toContain(
      `<rect x="3" y="7" width="10" height="7"`,
    );
    expect(ICON_PATHS["lock-open"].outline).not.toBe(ICON_PATHS.lock.outline);
    expect(ICON_PATHS["lock-open"].solid).toContain("<");
  });
});

describe("Icon flipped", () => {
  it("turns the same glyph 180° when flipped, so a change can animate", () => {
    const [flipped, setFlipped] = createSignal(false);
    const { container } = render(() => (
      <Icon name="chevron-up" flipped={flipped()} />
    ));
    const el = container.querySelector(".jtf-icon")!;
    const svg = el.querySelector("svg");
    expect(el.classList.contains("jtf-icon--turnable")).toBe(true);
    expect(el.classList.contains("jtf-icon--flipped")).toBe(false);
    setFlipped(true);
    expect(el.classList.contains("jtf-icon--flipped")).toBe(true);
    // The same svg stays, so the transform transitions instead of swapping.
    expect(el.querySelector("svg")).toBe(svg);
  });

  it("adds no turn classes when flipped is omitted", () => {
    const { container } = render(() => <Icon name="chevron-up" />);
    const el = container.querySelector(".jtf-icon")!;
    expect(el.classList.contains("jtf-icon--turnable")).toBe(false);
  });
});

// A light/dark switch shows a sun for light and a moon for dark (thorcasting,
// Peter 2026-11-25). The sun must not read as `settings`, which is a gear with
// a small hub: the sun is a big disc with short rays clear of it.
describe("Icon sun and moon glyphs", () => {
  it.each(["sun", "moon"] as const)("%s is registered with outline + solid", (name) => {
    expect(ICON_PATHS[name].outline).toMatch(/<(path|circle)/);
    expect(ICON_PATHS[name].solid).toMatch(/<(path|circle)/);
  });

  it.each(["sun", "moon"] as const)("%s sits in the ui group", (name) => {
    expect(ICON_GROUPS.ui).toContain(name);
  });

  it("draws the sun's disc larger than the settings hub", () => {
    const r = (svg: string) => Number(/<circle[^>]*\br="([\d.]+)"/.exec(svg)?.[1]);
    expect(r(ICON_PATHS.sun.outline)).toBeGreaterThan(r(ICON_PATHS.settings.outline));
  });

  it("renders with the name as aria-label, which a caller can override", () => {
    const { container } = render(() => (
      <>
        <Icon name="moon" />
        <Icon name="sun" aria-label="Light theme" />
      </>
    ));
    const els = container.querySelectorAll('[role="img"]');
    expect(els[0]?.getAttribute("aria-label")).toBe("moon");
    expect(els[1]?.getAttribute("aria-label")).toBe("Light theme");
  });
});

describe("arrows-left-right", () => {
  it("is a navigation icon with both variants, like arrows-up-down", () => {
    expect(ICON_GROUPS.navigation).toContain("arrows-left-right");
    expect(ICON_PATHS["arrows-left-right"].outline).toContain("M2 5h12");
    expect(ICON_PATHS["arrows-left-right"].solid).toContain("M2 5h12");
  });
});

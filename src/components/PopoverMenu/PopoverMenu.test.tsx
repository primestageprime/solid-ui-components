import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, fireEvent, cleanup } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { PopoverMenu, RightPopoverMenu, SubHeaderMenu } from "./index";
import { ICON_PATHS, type IconName } from "../Icon/Icon";

// The panel portals to document.body (5081e93: ancestor overflow must not
// clip it), so panel/header queries go to the body, not the render container;
// cleanup between tests disposes the portal so body queries never see a
// previous test's panel.
afterEach(cleanup);

const ITEMS = [{ id: "logout", label: "Logout" }] as const;

const openPanel = (container: HTMLElement) => {
  fireEvent.click(container.querySelector(".sui-popover-menu__trigger")!);
};

const headerEl = (): HTMLElement | null =>
  document.body.querySelector(".sui-popover-menu__header");

describe("PopoverMenu footer slot", () => {
  it("renders no footer element when footer is omitted", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="Account" items={[...ITEMS]} onSelect={() => {}} />
    ));
    openPanel(container);
    expect(document.body.querySelector(".sui-popover-menu__footer")).toBeNull();
  });

  it("renders the footer below the items, non-interactive and out of keyboard nav", () => {
    const { container } = render(() => (
      <PopoverMenu
        trigger="Account"
        footer={<span>ui v1.2.3</span>}
        items={[...ITEMS]}
        onSelect={() => {}}
      />
    ));
    openPanel(container);
    const footer = document.body.querySelector(".sui-popover-menu__footer") as HTMLElement;
    expect(footer.textContent).toBe("ui v1.2.3");
    expect(footer.getAttribute("role")).toBe("presentation");
    expect(footer.hasAttribute("tabindex")).toBe(false);
    const panel = document.body.querySelector(".sui-popover-menu__panel")!;
    expect(panel.lastElementChild).toBe(footer);
  });
});

describe("PopoverMenu header slot", () => {
  it("renders no header element when header is omitted", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="Account" items={[...ITEMS]} onSelect={() => {}} />
    ));
    openPanel(container);
    expect(headerEl()).toBeNull();
  });

  it("renders the header above the items, non-interactive and out of keyboard nav", () => {
    const { container } = render(() => (
      <PopoverMenu
        trigger="Account"
        header={<span>user@example.com</span>}
        items={[...ITEMS]}
        onSelect={() => {}}
      />
    ));
    openPanel(container);

    const header = headerEl() as HTMLElement;
    expect(header).not.toBeNull();
    expect(header.textContent).toContain("user@example.com");
    // role=presentation removes it from menu semantics; no tabindex → not focusable.
    expect(header.getAttribute("role")).toBe("presentation");
    expect(header.hasAttribute("tabindex")).toBe(false);
    // It is the first child of the panel, above the menu items.
    const panel = document.body.querySelector(".sui-popover-menu__panel")!;
    expect(panel.firstElementChild).toBe(header);
  });

  it("header does not trigger onSelect when clicked", () => {
    let selected: string | null = null;
    const { container } = render(() => (
      <PopoverMenu
        trigger="Account"
        header={<span>user@example.com</span>}
        items={[...ITEMS]}
        onSelect={(id) => (selected = id)}
      />
    ));
    openPanel(container);
    fireEvent.click(headerEl()!);
    expect(selected).toBeNull();
  });

  it("RightPopoverMenu inherits the header slot", () => {
    const { container } = render(() => (
      <RightPopoverMenu
        trigger="Account"
        header={<span>me@corp.io</span>}
        items={[...ITEMS]}
        onSelect={() => {}}
      />
    ));
    openPanel(container);
    const header = headerEl();
    expect(header).not.toBeNull();
    expect(header!.textContent).toContain("me@corp.io");
  });
});

describe("PopoverMenu active item", () => {
  const itemEls = (): HTMLElement[] =>
    Array.from(document.body.querySelectorAll(".sui-popover-menu__item"));

  it("marks only the active item with the modifier class and aria-current", () => {
    const { container } = render(() => (
      <PopoverMenu
        trigger="View"
        items={[
          { id: "day", label: "Day" },
          { id: "week", label: "Week", active: true },
        ]}
        onSelect={() => {}}
      />
    ));
    openPanel(container);

    const [day, week] = itemEls();
    expect(week.classList.contains("sui-popover-menu__item--active")).toBe(
      true,
    );
    expect(week.getAttribute("aria-current")).toBe("true");
    // The role stays menuitem — aria-current, not aria-checked.
    expect(week.getAttribute("role")).toBe("menuitem");
    expect(week.hasAttribute("aria-checked")).toBe(false);

    expect(day.classList.contains("sui-popover-menu__item--active")).toBe(
      false,
    );
    expect(day.hasAttribute("aria-current")).toBe(false);
  });

  it("omits the modifier and aria-current when active is absent", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="View" items={[...ITEMS]} onSelect={() => {}} />
    ));
    openPanel(container);

    const [only] = itemEls();
    expect(only.classList.contains("sui-popover-menu__item--active")).toBe(
      false,
    );
    expect(only.hasAttribute("aria-current")).toBe(false);
  });
});

/** The markup an inline glyph renders, read back through jsdom. */
const glyphMarkup = (name: IconName): string => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.innerHTML = ICON_PATHS[name].outline;
  return svg.innerHTML;
};

const caretOf = (container: HTMLElement): HTMLElement =>
  container.querySelector(".sui-popover-menu__caret") as HTMLElement;

describe("PopoverMenu caretIcon", () => {
  it("draws a chevron that turns over by default", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="Account" items={[...ITEMS]} onSelect={() => {}} />
    ));
    const caret = caretOf(container);
    expect(caret.querySelector("svg")?.innerHTML).toBe(glyphMarkup("chevron-down"));
    expect(caret.classList.contains("sui-popover-menu__caret--still")).toBe(false);
  });

  it("draws the given glyph, which stays still", () => {
    const { container } = render(() => (
      <RightPopoverMenu
        trigger="Mode"
        items={[...ITEMS]}
        onSelect={() => {}}
        caretIcon="menu"
      />
    ));
    const caret = caretOf(container);
    expect(caret.querySelector("svg")?.innerHTML).toBe(glyphMarkup("menu"));
    expect(caret.classList.contains("sui-popover-menu__caret--still")).toBe(true);
  });
});

describe("PopoverMenu triggerLabel", () => {
  it("names the trigger with aria-label when stated", () => {
    const { container } = render(() => (
      <PopoverMenu trigger={<span>AL</span>} triggerLabel="Account menu for Ada" items={[...ITEMS]} onSelect={() => {}} />
    ));
    const t = container.querySelector(".sui-popover-menu__trigger")!;
    expect(t.getAttribute("aria-label")).toBe("Account menu for Ada");
  });

  it("carries no aria-label when the prop is absent", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="Account" items={[...ITEMS]} onSelect={() => {}} />
    ));
    expect(container.querySelector(".sui-popover-menu__trigger")!.hasAttribute("aria-label")).toBe(false);
  });

  it("RightPopoverMenu forwards it", () => {
    const { container } = render(() => (
      <RightPopoverMenu trigger="x" triggerLabel="Menu" items={[...ITEMS]} onSelect={() => {}} />
    ));
    expect(container.querySelector(".sui-popover-menu__trigger")!.getAttribute("aria-label")).toBe("Menu");
  });
});

// The panel is portaled to the end of <body>, so Tab from the trigger never
// reaches it: the menu has to take focus itself (WAI-ARIA menu button).
describe("PopoverMenu keyboard and screen-reader access", () => {
  const THREE = [
    { id: "a", label: "Alpha" },
    { id: "b", label: "Beta" },
    { id: "c", label: "Gamma" },
  ] as const;

  const items = (): HTMLElement[] =>
    Array.from(document.body.querySelectorAll<HTMLElement>('[role="menuitem"]'));
  const trigger = (container: HTMLElement): HTMLElement =>
    container.querySelector(".sui-popover-menu__trigger") as HTMLElement;
  const flush = () => new Promise((r) => requestAnimationFrame(() => r(null)));

  it("announces a menu and whether it is open", () => {
    const { container } = render(() => (
      <PopoverMenu trigger="More" items={[...THREE]} onSelect={() => {}} />
    ));
    expect(trigger(container).getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    openPanel(container);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    const panel = document.body.querySelector(".sui-popover-menu__panel")!;
    expect(panel.getAttribute("role")).toBe("menu");
  });

  it("moves focus to the first item on open", async () => {
    const { container } = render(() => (
      <PopoverMenu trigger="More" items={[...THREE]} onSelect={() => {}} />
    ));
    openPanel(container);
    await flush();
    expect(document.activeElement).toBe(items()[0]);
  });

  it("walks the items with the arrow keys, wrapping at both ends", async () => {
    const { container } = render(() => (
      <PopoverMenu trigger="More" items={[...THREE]} onSelect={() => {}} />
    ));
    openPanel(container);
    await flush();
    fireEvent.keyDown(items()[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[1]);
    fireEvent.keyDown(items()[1], { key: "ArrowUp" });
    fireEvent.keyDown(items()[0], { key: "ArrowUp" });
    expect(document.activeElement).toBe(items()[2]);
    fireEvent.keyDown(items()[2], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items()[0]);
  });

  it("Escape closes and hands focus back to the trigger", async () => {
    const { container } = render(() => (
      <PopoverMenu trigger="More" items={[...THREE]} onSelect={() => {}} />
    ));
    openPanel(container);
    await flush();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger(container));
  });

  it("choosing an item hands focus back to the trigger", async () => {
    const { container } = render(() => (
      <PopoverMenu trigger="More" items={[...THREE]} onSelect={() => {}} />
    ));
    openPanel(container);
    await flush();
    fireEvent.keyDown(items()[1], { key: "Enter" });
    expect(items()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger(container));
  });
});

describe("PopoverMenu groups and the nav trigger", () => {
  const GROUPED = [
    { id: "fortnight", label: "Fortnight", group: "Reports" },
    { id: "nox", label: "NOx Report", group: "Reports" },
    { id: "triage", label: "Triage by Asset", group: "Tools" },
  ] as const;

  it("puts one heading above each run of a group, and the headings are not menu items", () => {
    const { getByRole } = render(() => (
      <PopoverMenu trigger="More" items={[...GROUPED] as [(typeof GROUPED)[number], ...(typeof GROUPED)[number][]]} onSelect={() => {}} />
    ));
    fireEvent.click(getByRole("button"));
    const headings = Array.from(document.body.querySelectorAll(".sui-popover-menu__group"), (h) => h.textContent);
    expect(headings).toEqual(["Reports", "Tools"]);
    expect(document.body.querySelectorAll('[role="menuitem"]')).toHaveLength(3);
  });

  it('triggerStyle="nav" draws the trigger as a nav link, and triggerActive as the active one', () => {
    const { getByRole } = render(() => (
      <PopoverMenu trigger="Reports" items={[{ id: "a", label: "A" }]} onSelect={() => {}} triggerStyle="nav" triggerActive />
    ));
    expect(getByRole("button").className).toMatch(/sui-popover-menu__trigger--nav/);
    expect(getByRole("button").className).toMatch(/sui-popover-menu__trigger--active/);
  });

  it('triggerStyle="outlined" draws the small trigger with a border', () => {
    const { getByRole } = render(() => (
      <PopoverMenu trigger="Edit in builder" items={[{ id: "a", label: "A" }]} onSelect={() => {}} triggerStyle="outlined" size="sm" />
    ));
    expect(getByRole("button").className).toMatch(/sui-popover-menu__trigger--outlined/);
    expect(getByRole("button").className).toMatch(/sui-popover-menu__trigger--sm/);
  });
});

// The panel portals to `document.body`, where it is a SIBLING of a modal's
// overlay. At `z-index: 100` it opened behind the overlay (1000): the Tabs
// overflow kebab in a modal header did nothing visible. jsdom applies no
// stylesheet, so the numbers are read from the CSS files, as the Tooltip and
// Select guards do.
describe("PopoverMenu inside a Modal", () => {
  it("paints its panel above the modal overlay", () => {
    const zIndexOf = (css: string, selector: string): number => {
      const block = css.slice(css.indexOf(selector));
      const match = block.slice(0, block.indexOf("}")).match(/z-index:\s*(\d+)/);
      return Number(match?.[1]);
    };
    const components = join(__dirname, "..");
    const panel = zIndexOf(
      readFileSync(join(components, "PopoverMenu/PopoverMenu.css"), "utf8"),
      ".sui-popover-menu__panel {",
    );
    const overlay = zIndexOf(
      readFileSync(join(components, "Modal/Modal.css"), "utf8"),
      ".sui-modal-overlay {",
    );
    expect(overlay).toBeGreaterThan(0);
    expect(panel).toBeGreaterThan(overlay);
  });
});

describe("SubHeaderMenu", () => {
  it("draws the label as an outlined small trigger, menu left-aligned", () => {
    let picked = "";
    const { container } = render(() => (
      <SubHeaderMenu
        label="Edit in builder"
        items={[{ id: "payroll", label: "Payroll" }]}
        onSelect={(id) => {
          picked = id;
        }}
      />
    ));
    const trigger = container.querySelector(".sui-popover-menu__trigger")!;
    expect(trigger.textContent).toContain("Edit in builder");
    expect(trigger.classList.contains("sui-popover-menu__trigger--outlined")).toBe(true);
    expect(trigger.classList.contains("sui-popover-menu__trigger--sm")).toBe(true);
    openPanel(container);
    const item = Array.from(document.body.querySelectorAll("[role=menuitem]")).find(
      (el) => el.textContent === "Payroll",
    ) as HTMLElement;
    fireEvent.click(item);
    expect(picked).toBe("payroll");
  });

  it("names the trigger with triggerLabel when given", () => {
    const { container } = render(() => (
      <SubHeaderMenu
        label="Payroll"
        triggerLabel="Builder"
        items={[{ id: "payroll", label: "Payroll" }]}
        onSelect={() => {}}
      />
    ));
    const trigger = container.querySelector(".sui-popover-menu__trigger")!;
    expect(trigger.getAttribute("aria-label")).toBe("Builder");
  });
});

describe("PopoverMenu link rows (item.href)", () => {
  const rows = (): HTMLElement[] => [
    ...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]'),
  ];
  const mount = (onSelect: (id: string) => void) =>
    render(() => (
      <PopoverMenu
        trigger="Pages"
        items={[
          { id: "a", label: "Alpha", href: "#alpha" },
          { id: "b", label: "Beta", href: "#beta", disabled: true },
          { id: "c", label: "Gamma" },
        ]}
        onSelect={onSelect}
      />
    ));

  it("draws a real link; a disabled row and a row with no href stay list items", () => {
    const { container } = mount(() => {});
    openPanel(container);
    expect(rows().map((r) => [r.tagName, r.getAttribute("href")])).toEqual([
      ["A", "#alpha"],
      ["LI", null],
      ["LI", null],
    ]);
  });

  it("a click reaches the document unprevented (a router's delegation), closes the menu, and skips onSelect", () => {
    const chosen: string[] = [];
    const seen: { href: string | null; prevented: boolean }[] = [];
    const router = (e: MouseEvent) => {
      const a = e.composedPath().find((n) => n instanceof HTMLAnchorElement);
      seen.push({
        href: (a as HTMLAnchorElement | undefined)?.getAttribute("href") ?? null,
        prevented: e.defaultPrevented,
      });
      e.preventDefault();
    };
    const { container } = mount((id) => chosen.push(id));
    openPanel(container);
    document.addEventListener("click", router);
    fireEvent.click(rows()[0]);
    document.removeEventListener("click", router);
    expect(seen).toEqual([{ href: "#alpha", prevented: false }]);
    expect(chosen).toEqual([]);
    expect(rows()).toEqual([]);
  });

  it("Space follows the link", () => {
    const { container } = mount(() => {});
    openPanel(container);
    let clicked = 0;
    rows()[0].addEventListener("click", (e) => {
      e.preventDefault();
      clicked++;
    });
    fireEvent.keyDown(rows()[0], { key: " " });
    expect(clicked).toBe(1);
  });
});

describe("PopoverMenu placement", () => {
  // jsdom has no layout: state the trigger's box and the panel's height.
  const layOut = (top: number, menuHeight: number) => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(200, top, 40, 26));
    const height = vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(menuHeight);
    return () => {
      rect.mockRestore();
      height.mockRestore();
    };
  };
  const panelAt = (top: number, menuHeight: number): CSSStyleDeclaration => {
    const restore = layOut(top, menuHeight);
    const { container } = render(() => <PopoverMenu trigger="Account" items={[...ITEMS]} onSelect={() => {}} />);
    openPanel(container);
    restore();
    return document.body.querySelector<HTMLElement>(".sui-popover-menu__panel")!.style;
  };

  it("stands 4px under its trigger while it fits there", () => {
    const style = panelAt(100, 200);
    expect([style.top, style.bottom, style.maxHeight]).toEqual(["130px", "", ""]);
  });

  it("opens upward on a trigger near the bottom of the page", () => {
    const style = panelAt(window.innerHeight - 40, 200);
    expect([style.top, style.bottom, style.maxHeight]).toEqual(["", "44px", ""]);
  });

  it("scrolls inside itself when neither side has the room", () => {
    const style = panelAt(100, 5000);
    expect(style.top).toBe("130px");
    expect(style.maxHeight).toBe(`${window.innerHeight - 134}px`);
    expect(style.overflowY).toBe("auto");
  });
});

describe("PopoverMenu split line: a pick-one toggle", () => {
  const radios = (): HTMLElement[] => Array.from(document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));

  /** As an app wires its themes: the pick changes state, and the items are rebuilt from it. */
  const openSplit = async () => {
    const picked: string[] = [];
    const [value, setValue] = createSignal("hud");
    const row = (id: string) => ({ id, label: id, icon: "gear" as const, iconOnly: true, group: "Theme", active: value() === id });
    const { container } = render(() => (
      <PopoverMenu
        trigger="More"
        items={[row("hud"), row("dark"), row("light")]}
        onSelect={(id) => {
          picked.push(id);
          setValue(id);
        }}
      />
    ));
    fireEvent.click(container.querySelector(".sui-popover-menu__trigger")!);
    await frame();
    return picked;
  };
  const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));

  it("a pick applies at once, leaves the menu open and keeps focus on the picked icon", async () => {
    const picked = await openSplit();
    for (const [at, id] of [[1, "dark"], [2, "light"], [0, "hud"]] as const) {
      radios()[at].focus();
      fireEvent.click(radios()[at]);
      await frame();
      expect(picked.at(-1)).toBe(id);
      expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual([0, 1, 2].map((i) => String(i === at)));
      expect(document.activeElement).toBe(radios()[at]);
    }
  });
});

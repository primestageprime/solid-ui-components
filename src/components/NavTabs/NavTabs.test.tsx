import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { NavTabs } from "./NavTabs";
import { CenteredNavTabs, CompactNavTabs } from "./index";
import type { NavTabsProps, PageGroup, PageTab, PanelTab } from "./types";

afterEach(cleanup);

const PAGES: readonly PageTab[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/briefing", label: "Briefing" },
  { href: "/timeline", label: "Timeline" },
  { href: "/scenarios", label: "Scenarios" },
];
const PANELS: readonly PanelTab[] = [
  { id: "report", label: "Report" },
  { id: "violations", label: "Violations", hint: "(3)" },
  { id: "missing", label: "Missing" },
];

const strip = (c: HTMLElement) => c.querySelector<HTMLElement>(".sui-nav-tabs__list")!;
const shown = (c: HTMLElement) =>
  [...strip(c).querySelectorAll<HTMLElement>(".sui-nav-tab, .sui-popover-menu__trigger--nav")].map(
    (el) => el.firstChild!.textContent,
  );
const openMenu = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const rows = () => screen.queryAllByRole("menuitem");

describe("NavTabs to pages", () => {
  it("is a named nav of real links, and marks the current page", () => {
    render(() => <NavTabs to="pages" label="Pages" items={PAGES} current="/briefing" />);
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeTruthy();
    expect(
      screen.getAllByRole("link").map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")]),
    ).toEqual([
      ["/dashboard", null],
      ["/briefing", "page"],
      ["/timeline", null],
      ["/scenarios", null],
    ]);
    expect(screen.queryByRole("tab")).toBeNull();
  });

  it("leaves a plain click to the document, where a router's link delegation reads it", () => {
    render(() => <NavTabs to="pages" label="Pages" items={PAGES} current="/briefing" />);
    const seen: [string | null, boolean][] = [];
    const router = (e: MouseEvent) => {
      const a = e.composedPath().find((n) => n instanceof HTMLAnchorElement) as HTMLAnchorElement;
      seen.push([a.getAttribute("href"), e.defaultPrevented]);
      e.preventDefault();
    };
    document.addEventListener("click", router);
    fireEvent.click(screen.getByRole("link", { name: "Timeline" }));
    document.removeEventListener("click", router);
    expect(seen).toEqual([["/timeline", false]]);
  });

  it("a group is a drop-down of links, current when one of its pages is", () => {
    const items: (PageTab | PageGroup)[] = [
      PAGES[0],
      { label: "Reports", children: [{ href: "/r/nox", label: "NOx" }, { href: "/r/asset", label: "Asset" }] },
    ];
    render(() => <NavTabs to="pages" label="Pages" items={items} current="/r/asset" />);
    const trigger = screen.getByRole("button", { name: "Reports" });
    expect(trigger.className).toMatch(/trigger--active/);
    fireEvent.click(trigger);
    expect(rows().map((r) => [r.tagName, r.getAttribute("href"), r.getAttribute("aria-current")])).toEqual([
      ["A", "/r/nox", null],
      ["A", "/r/asset", "page"],
    ]);
  });

  it("a page with onClose has a close button, and closing does not follow the link", () => {
    const closed: string[] = [];
    let clicks = 0;
    const items = PAGES.map((p, i) => (i === 2 ? { ...p, onClose: () => closed.push(p.href) } : p));
    render(() => <NavTabs to="pages" label="Pages" items={items} current="/dashboard" />);
    screen.getByRole("link", { name: "Timeline" }).addEventListener("click", () => clicks++);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Close Timeline" }));
    expect([closed, clicks]).toEqual([["/timeline"], 0]);
  });

  it("a disabled page has no address, keeps a tab stop, and its name says why", () => {
    const items = [PAGES[0], { ...PAGES[1], disabledReason: "Set a balance first" }];
    render(() => <NavTabs to="pages" label="Pages" items={items} current="/dashboard" />);
    const link = screen.getByRole("link", { name: "Briefing. Set a balance first" });
    expect([link.getAttribute("href"), link.getAttribute("aria-disabled"), link.tabIndex]).toEqual([null, "true", 0]);
  });

  it("keyboard focus on a disabled page shows the reason", async () => {
    const items = [PAGES[0], { ...PAGES[1], disabledReason: "Set a balance first" }];
    render(() => <NavTabs to="pages" label="Pages" items={items} current="/dashboard" />);
    fireEvent.keyDown(document.body, { key: "Tab" });
    screen.getByRole("link", { name: /Briefing/ }).focus();
    expect((await screen.findByRole("tooltip")).textContent).toContain("Set a balance first");
  });

  it("a menu-only page is a link in the menu, and shows in the strip while current", () => {
    const [current, setCurrent] = createSignal("/dashboard");
    const items = PAGES.map((p, i) => (i === 1 ? { ...p, menuOnly: true } : p));
    const { container } = render(() => (
      <NavTabs to="pages" label="Pages" items={items} current={current()} overflowLabel="More" />
    ));
    expect(shown(container)).toEqual(["Dashboard", "Timeline", "Scenarios"]);
    openMenu("More");
    expect(rows().map((r) => r.getAttribute("href"))).toEqual(["/briefing"]);
    setCurrent("/briefing");
    expect(shown(container)).toEqual(["Dashboard", "Briefing", "Timeline", "Scenarios"]);
  });
});

describe("NavTabs to panels", () => {
  const mount = (initial = "report") => {
    const [current, setCurrent] = createSignal(initial);
    const opened: string[] = [];
    const view = render(() => (
      <NavTabs
        to="panels"
        label="Sections"
        items={PANELS}
        current={current()}
        onOpen={(id) => {
          opened.push(id);
          setCurrent(id);
        }}
      />
    ));
    return { ...view, opened, setCurrent };
  };
  const tabs = () =>
    screen.getAllByRole("tab").map((t) => [t.getAttribute("aria-selected"), t.tabIndex]);

  it("is a named tablist with one tab stop, on the open tab", () => {
    mount("violations");
    expect(screen.getByRole("tablist", { name: "Sections" })).toBeTruthy();
    expect(tabs()).toEqual([["false", -1], ["true", 0], ["false", -1]]);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("puts the tab stop on the first tab when no tab is open", () => {
    mount("nothing");
    expect(tabs()).toEqual([["false", 0], ["false", -1], ["false", -1]]);
  });

  it("a click opens a tab", () => {
    const { opened } = mount();
    fireEvent.click(screen.getByRole("tab", { name: /Violations/ }));
    expect(opened).toEqual(["violations"]);
  });

  it("the arrow keys, Home and End open the tab they move to, and focus follows", () => {
    const { opened } = mount();
    screen.getAllByRole("tab")[0].focus();
    for (const key of ["ArrowRight", "End", "ArrowRight", "ArrowLeft", "Home", "x"])
      fireEvent.keyDown(document.activeElement!, { key });
    expect(opened).toEqual(["violations", "missing", "report", "missing", "report"]);
    expect(document.activeElement).toBe(screen.getAllByRole("tab")[0]);
  });

  it("draws the hint, the status and the end icon, and mutes only a closed tab", () => {
    const items: PanelTab[] = [
      { id: "a", label: "A", muted: true },
      { id: "b", label: "B", muted: true, status: "error", iconEnd: <i data-testid="chevron" /> },
      { id: "c", label: "C", status: "warning", hint: "✓" },
    ];
    const { container } = render(() => (
      <NavTabs to="panels" label="S" items={items} current="a" onOpen={() => {}} />
    ));
    expect(container.querySelectorAll(".sui-nav-tab--muted")).toHaveLength(1);
    expect(screen.getByRole("img", { name: "Missing data" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Partial data" })).toBeTruthy();
    expect(screen.getByTestId("chevron")).toBeTruthy();
    expect(screen.getByText("✓")).toBeTruthy();
  });
});

// jsdom has no layout, so give it one: a strip of `room` px, 100px a tab.
describe("NavTabs folding", () => {
  let room = 1000;
  const saved = ["clientWidth", "offsetWidth"].map(
    (k) => [k, Object.getOwnPropertyDescriptor(HTMLElement.prototype, k)] as const,
  );
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => room });
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get: () => 100 });
  });
  afterEach(() => {
    for (const [k, d] of saved) {
      if (d) Object.defineProperty(HTMLElement.prototype, k, d);
      else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[k];
    }
  });
  const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
  const resize = async (to: number) => {
    room = to;
    window.dispatchEvent(new Event("resize"));
    await frame();
  };

  it("folds at mount, and the menu's rows are links", () => {
    room = 260;
    const { container } = render(() => (
      <NavTabs to="pages" label="Pages" items={PAGES} current="/dashboard" />
    ));
    expect(shown(container)).toEqual(["Dashboard", "Briefing"]);
    openMenu("More pages");
    expect(rows().map((r) => r.getAttribute("href"))).toEqual(["/timeline", "/scenarios"]);
  });

  it("keeps the current page in the strip at every width, in order, and unfolds again", async () => {
    room = 1000;
    const { container } = render(() => (
      <NavTabs to="pages" label="Pages" items={PAGES} current="/scenarios" />
    ));
    expect(shown(container)).toHaveLength(4);
    await resize(260);
    expect(shown(container)).toEqual(["Dashboard", "Scenarios"]);
    await resize(60);
    expect(shown(container)).toEqual(["Scenarios"]);
    await resize(1000);
    expect(shown(container)).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "More pages" })).toBeNull();
  });

  it("a panel opened from the menu comes into the strip, and focus stays on the menu", async () => {
    room = 260;
    const [current, setCurrent] = createSignal("report");
    const items = [...PANELS, { id: "overview", label: "Overview" }];
    const { container } = render(() => (
      <NavTabs to="panels" label="S" items={items} current={current()} onOpen={setCurrent} />
    ));
    expect(shown(container)).toEqual(["Report", "Violations"]);
    openMenu("More tabs");
    fireEvent.click(screen.getByRole("menuitem", { name: "Overview" }));
    await frame();
    expect(shown(container)).toEqual(["Report", "Overview"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "More tabs" }));
  });
});

// The cut itself is CSS, which jsdom does not lay out. So this gives a label a
// text wider than its box, and checks that the whole name stays in reach.
describe("NavTabs with a label that is cut short", () => {
  const LONG = "Environmental Compliance";
  const group: PageGroup = { label: LONG, children: [{ href: "/a", label: "A" }] };
  const kinds: [string, NavTabsProps, string][] = [
    ["page", { to: "pages", label: "P", items: [{ href: "/a", label: LONG }], current: "/a" }, "link"],
    ["group", { to: "pages", label: "P", items: [group], current: "/a" }, "button"],
    ["panel", { to: "panels", label: "P", items: [{ id: "a", label: LONG }], current: "a", onOpen: () => {} }, "tab"],
  ];
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(kinds)("a %s tab keeps its whole name, and gives it on hover", async (_, props, role) => {
    vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(180);
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(60);
    render(() => <NavTabs {...props} />);
    const tab = screen.getByRole(role, { name: LONG });
    await vi.waitFor(() => expect(tab.querySelector(`[title="${LONG}"]`)).not.toBeNull());
  });

  it("a label that fits has no hover text", async () => {
    render(() => <NavTabs {...kinds[0][1]} />);
    await Promise.resolve();
    expect(screen.getByRole("link").querySelector("[title]")).toBeNull();
  });
});

describe("NavTabs variants and types", () => {
  it("compact and centred bake a class; neither is a prop", () => {
    const compact = render(() => (
      <CompactNavTabs to="panels" label="S" items={PANELS} current="report" onOpen={() => {}} />
    ));
    expect(compact.container.querySelector(".sui-nav-tabs--compact")).toBeTruthy();
    const centred = render(() => (
      <CenteredNavTabs to="pages" label="P" items={PAGES} current="/briefing" />
    ));
    expect(centred.container.querySelector(".sui-nav-tabs--center")).toBeTruthy();
  });

  it("the wrong mix of kind and props does not type-check", () => {
    // @ts-expect-error a panel strip needs onOpen
    const deaf: NavTabsProps = { to: "panels", label: "S", current: "a", items: [] };
    // @ts-expect-error a page tab needs an address
    const lost: NavTabsProps = { to: "pages", label: "P", current: "a", items: [{ label: "A" }] };
    expect([deaf.to, lost.to]).toEqual(["panels", "pages"]);
  });
});

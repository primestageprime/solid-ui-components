// NavTabs — one component for moving around, in three rooms: the page's own
// width, 520px and 300px. All three share one state, so a page opened in one
// room is current in all of them, and the fold differs by width alone.
//
// The showcase plays the app. `useDemoRouter` does what a client-side router
// does: it listens on the document for a plain click on a link and routes it.
// NavTabs itself never handles the click. A middle-click or "open in new tab"
// goes to the real address, which opens this page on that tab.
import { attrValue, onMount } from "../../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import {
  CenteredNavTabs,
  CompactNavTabs,
  NavTabs,
  type PageGroup,
  type PageTab,
  type PanelTab,
} from "../../src/components/NavTabs";
import { Icon } from "../../src/components/Icon";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const ROOMS = [
  { id: "wide", label: "Full width" },
  { id: "520", label: "520px" },
  { id: "300", label: "300px" },
] as const;

const Rooms = (props: { children: () => JSX.Element }) => (
  <For each={ROOMS}>
    {(room) => (
      <div class="nav-tabs-demo" data-room={attrValue(room.id)}>
        <MutedBody>{room.label}</MutedBody>
        {props.children()}
      </div>
    )}
  </For>
);

const address = (page: string): string => `?page=${page}#/nav-tabs`;
const pageOf = (href: string): string | null =>
  new URL(href, location.href).searchParams.get("page");

/** The open page, routed the way a client-side router routes a link. */
const useDemoRouter = (first: string) => {
  const [page, setPage] = createSignal(pageOf(location.href) ?? first);
  const route = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.composedPath().find((n) => n instanceof HTMLAnchorElement);
    const to = link instanceof HTMLAnchorElement && link.href ? pageOf(link.href) : null;
    if (to === null) return;
    e.preventDefault();
    setPage(to);
  };
  onMount(() => document.addEventListener("click", route));
  onCleanup(() => document.removeEventListener("click", route));
  return [page, setPage] as const;
};

/** Pages the reader can close and find again in "More". */
const CLOSABLE = ["timeline", "configure", "import"];
const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  briefing: "Briefing",
  timeline: "Timeline",
  scenarios: "Scenarios",
  configure: "Configure",
  import: "Import",
};
const REPORTS: PageGroup = {
  label: "Reports",
  children: [
    { href: address("fortnight"), label: "Fortnight" },
    { href: address("durability"), label: "Durability" },
    { href: address("nox"), label: "NOx Report" },
  ],
};

const Pages: Component = () => {
  const [page, setPage] = useDemoRouter("scenarios");
  const [closed, setClosed] = createSignal<ReadonlySet<string>>(new Set(["import"]));
  const close = (id: string) => {
    if (page() === id) setPage("dashboard");
    setClosed(new Set([...closed(), id]));
  };
  const items = (): (PageTab | PageGroup)[] => [
    ...Object.entries(TITLES).map(
      ([id, label]): PageTab => ({
        href: address(id),
        label,
        menuOnly: closed().has(id),
        onClose: CLOSABLE.includes(id) ? () => close(id) : undefined,
      }),
    ),
    { href: address("compare"), label: "Compare", disabledReason: "Set a starting balance first." },
    REPORTS,
  ];
  return (
    <>
      <Rooms>
        {() => <NavTabs to="pages" label="Pages" items={items()} current={address(page())} overflowLabel="More" />}
      </Rooms>
      <MutedBody>
        Open page: {page()}. Timeline, Configure and Import can close: point at one for its ×. A
        closed page is in "More". Compare is off and says why. Middle-click any page to open it in a
        new tab.
      </MutedBody>
    </>
  );
};

const SECTIONS: readonly PanelTab[] = [
  { id: "report", label: "Report" },
  { id: "violations", label: "Violations", hint: "(3)" },
  { id: "ftir", label: "FTIR", status: "error" },
  { id: "scr", label: "SCR", status: "warning" },
  { id: "power", label: "Power" },
  { id: "import", label: "Import", hint: "✓" },
  { id: "overview", label: "Overview" },
];

const Panels: Component = () => {
  const [open, setOpen] = createSignal("violations");
  return (
    <>
      <Rooms>
        {() => <NavTabs to="panels" label="Report sections" items={SECTIONS} current={open()} onOpen={setOpen} />}
      </Rooms>
      <MutedBody>Open panel: {open()}. Click a tab, then use the arrow keys, Home and End.</MutedBody>
    </>
  );
};

const Compact: Component = () => {
  const [open, setOpen] = createSignal("nox");
  const items = (): PanelTab[] =>
    [
      { id: "nox", label: "NOx (2/4)" },
      { id: "co", label: "CO (0/3)", muted: true },
      { id: "flow", label: "Flow (1/2)" },
      { id: "o2", label: "O2 (0/2)", muted: true },
    ].map((t) => ({
      ...t,
      iconEnd: <Icon name="chevron-down" size="sm" flipped={t.id === open()} aria-hidden="true" />,
    }));
  return (
    <div class="nav-tabs-demo" data-room="520">
      <CompactNavTabs to="panels" label="Instruments" items={items()} current={open()} onOpen={setOpen} />
    </div>
  );
};

const Centered: Component = () => {
  const [page] = useDemoRouter("dashboard");
  const items = (): PageTab[] =>
    ["dashboard", "briefing", "timeline"].map((id) => ({ href: address(id), label: TITLES[id] }));
  return (
    <div class="nav-tabs-demo" data-room="wide">
      <CenteredNavTabs to="pages" label="Centred pages" items={items()} current={address(page())} />
    </div>
  );
};

export const NavTabsShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>NavTabs</SectionTitle>
      <MutedBody>
        The theme decides how the current tab is marked. Change "Theme" at the top of the sidebar:
        HUD, Default and Colorblind-safe underline it, Material 3 fills a pill.
      </MutedBody>
    </div>
    <div class="example-group">
      <SectionTitle>Go to a page</SectionTitle>
      <Pages />
    </div>
    <div class="example-group">
      <SectionTitle>Switch a panel</SectionTitle>
      <Panels />
    </div>
    <div class="example-group">
      <SectionTitle>CompactNavTabs, above dense content</SectionTitle>
      <Compact />
    </div>
    <div class="example-group">
      <SectionTitle>CenteredNavTabs, for an app header</SectionTitle>
      <Centered />
    </div>
  </div>
);

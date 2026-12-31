// AppTopBar — ONE app header for every app. Two apps fill the same frame: jtf
// (brand, grouped nav, job queue, account menu with Settings and a version) and
// Forecasting (brand, company switcher, eight pages, SpreadTopBarActions). Each pair
// sits in the same container width, so the two compare directly.
//
// The showcase plays the app, as nav-tabs.tsx does: it listens on the document
// for a plain click on a link and routes it. Sample data only.
import { attrValue, onMount } from "../../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import { EllipsizedSubtleDropdown } from "../../src/components/Dropdown";
import { SmallButton } from "../../src/components/Button";
import { HugClusterRow } from "../../src/components/Layout";
import {
  NavTabs,
  type PageGroup,
  type PageLink,
} from "../../src/components/NavTabs";
import type { NotificationItem } from "../../src/components/NotificationCenter";
import { BrandLink } from "../../src/components/BrandLink";
import { AppTopBar } from "../../src/components/PageShell";
import {
  DisplayTitleText,
  MutedBody,
  NoWrapSublabel,
  SectionTitle,
} from "../../src/components/Text";
import { BarCountButton } from "../../src/components/TooltipIconButton";
import { type ColorMode, SpreadTopBarActions } from "../../src/components/TopBarActions";
import { BarUserMenu, type UserMenuUser } from "../../src/components/UserMenu";

const ROOMS = [
  { id: "1280", label: "Desktop, 1280px" },
  { id: "820", label: "Tablet, 820px" },
  { id: "390", label: "Phone, 390px" },
] as const;

const USER: UserMenuUser = { name: "Sam Rivera", email: "sam@example.com" };

type App = "jtf" | "forecasting";

const address = (app: App, page: string): string =>
  `?${app}=${page}#/app-top-bar`;
const link = (app: App, page: string, label: string): PageLink => ({
  href: address(app, page),
  label,
});

/** The app's open page, routed the way a client-side router routes a link. */
const useDemoRouter = (app: App, first: string) => {
  const pageOf = (href: string) =>
    new URL(href, location.href).searchParams.get(app);
  const [page, setPage] = createSignal(pageOf(location.href) ?? first);
  const route = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = e.composedPath().find((n) => n instanceof HTMLAnchorElement);
    const to = el instanceof HTMLAnchorElement ? pageOf(el.href) : null;
    if (to === null) return;
    e.preventDefault();
    setPage(to);
  };
  onMount(() => document.addEventListener("click", route));
  onCleanup(() => document.removeEventListener("click", route));
  return () => address(app, page());
};

const JTF_PAGES: readonly (PageLink | PageGroup)[] = [
  link("jtf", "calls", "Vessel Calls"),
  {
    label: "Reports",
    children: [
      link("jtf", "fortnight", "Fortnight"),
      link("jtf", "thousand-hour", "Thousand Hour"),
      link("jtf", "nox", "NOx Report"),
      link("jtf", "qaqc", "CEMS Data QA/QC Checks"),
    ],
  },
  {
    label: "Tools",
    children: [
      link("jtf", "triage", "Triage by Asset"),
      link("jtf", "cems", "CEMS Explorer"),
      link("jtf", "timestamps", "Timestamp Reconciliation"),
    ],
  },
];

const JtfHeader: Component<{
  current: string;
  jobs: number;
  onEvent: (e: string) => void;
}> = (props) => (
  <AppTopBar
    title={
      // jtf's own link to its first page (`TitleLink` in its ui/nav.tsx). Its
      // text is 32px today, which makes the bar taller in some themes.
      // 26px is the nearest SUI step that keeps the height.
      <a class="app-top-bar-demo__brand" href={address("jtf", "calls")}>
        <DisplayTitleText>JTF</DisplayTitleText>
      </a>
    }
    nav={
      <NavTabs
        to="pages"
        label="JTF pages"
        items={JTF_PAGES}
        current={props.current}
      />
    }
    actions={
      <HugClusterRow>
        <BarCountButton
          icon="hourglass"
          label="Job Queue"
          count={props.jobs}
          running={props.jobs > 0}
          onClick={() => props.onEvent("open the job queue")}
        />
        <BarUserMenu
          user={USER}
          items={[{ id: "settings", label: "Settings", icon: "settings" }]}
          onSelect={(id) => props.onEvent(`open ${id}`)}
          onSignIn={() => props.onEvent("sign in")}
          onSignOut={() => props.onEvent("sign out")}
          footer={<NoWrapSublabel>ui v1.2.3 · api v4.5.6</NoWrapSublabel>}
        />
      </HugClusterRow>
    }
  />
);

const COMPANIES = [
  { id: "long", label: "Northwind Traders International Holdings" },
  { id: "acme", label: "Acme" },
  { id: "globex", label: "Globex Shipping" },
];

const FORECASTING_PAGES = [
  "Briefing",
  "Timeline",
  "Scenarios",
  "Fit",
  "Import",
  "Accounts",
  "People",
  "Reports",
].map((label) => link("forecasting", label.toLowerCase(), label));

const ITEMS: NotificationItem[] = [
  { id: "import", title: "Import finished", detail: "42 rows added", when: "2m", tone: "info" },
  { id: "rate", title: "Rate needs a review", when: "1d", tone: "warning" },
];

const ForecastingHeader: Component<{
  current: string;
  company: string;
  onCompany: (id: string) => void;
  mode: ColorMode;
  onMode: (mode: ColorMode) => void;
  onEvent: (e: string) => void;
}> = (props) => (
  <AppTopBar
    title={<BrandLink name="thorcasting" href={address("forecasting", "briefing")} />}
    switcher={
      <EllipsizedSubtleDropdown
        items={COMPANIES}
        value={props.company}
        onChange={props.onCompany}
      />
    }
    nav={
      <NavTabs
        to="pages"
        label="Forecasting pages"
        items={FORECASTING_PAGES}
        current={props.current}
      />
    }
    actions={
      <SpreadTopBarActions
        notifications={{
          items: ITEMS,
          onAction: (item) => props.onEvent(`open "${item.title}"`),
        }}
        user={USER}
        mode={props.mode}
        onModeChange={props.onMode}
        onOpenSettings={() => props.onEvent("open settings")}
        onSignIn={() => props.onEvent("sign in")}
        onSignOut={() => props.onEvent("sign out")}
      />
    }
  />
);

export const AppTopBarShowcase: Component = () => {
  const jtfPage = useDemoRouter("jtf", "calls");
  const forecastingPage = useDemoRouter("forecasting", "scenarios");
  const [company, setCompany] = createSignal("long");
  const [mode, setMode] = createSignal<ColorMode>("light");
  const [jobs, setJobs] = createSignal(2);
  const [last, setLast] = createSignal("nothing yet");
  return (
    <div class="component-section component-section--full">
      <SectionTitle>AppTopBar</SectionTitle>
      <MutedBody>
        One header for every app. The frame owns the bar, the order and which
        part grows. Each app fills the brand, the switcher, the nav and the
        actions. Top: jtf. Bottom: Forecasting. Last event: {last()}.
      </MutedBody>
      <HugClusterRow>
        <SmallButton onClick={() => setJobs(0)}>Job queue idle</SmallButton>
        <SmallButton onClick={() => setJobs((n) => n + 1)}>Run a job</SmallButton>
        <MutedBody>jtf's jobs running: {jobs()}</MutedBody>
      </HugClusterRow>
      <For each={ROOMS}>
        {(room) => (
          <div class="example-group">
            <MutedBody>{room.label}</MutedBody>
            <div class="app-top-bar-demo" data-room={attrValue(room.id)}>
              <JtfHeader
                current={jtfPage()}
                jobs={jobs()}
                onEvent={setLast}
              />
              <ForecastingHeader
                current={forecastingPage()}
                company={company()}
                onCompany={setCompany}
                mode={mode()}
                onMode={setMode}
                onEvent={setLast}
              />
            </div>
          </div>
        )}
      </For>
    </div>
  );
};

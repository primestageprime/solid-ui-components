// The Forecasting app's header: SUI's AppTopBar with its holes filled once,
// for every page of the app (Timeline, Scenarios, ...). A page imports it and
// passes its own address and the letters it gives the holes; it never fills
// them itself. One file per app, so the header is the same on every page.
import { trackedEffect } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import { onCleanup } from "../../src/internal/solid-compat";
import { AlsoHere, AppTopBar, NavTabs, Picker, TextLabel, TopBarActions } from "../../src/index";
import { BpHole } from "../page-kit/blueprint";
import { createHeld } from "../page-kit/held";
import { type Mode, loadGreyTheme } from "../page-kit/greyTheme";

const PAGES = ["Briefing", "Timeline", "Scenarios", "Fit", "Import", "Accounts", "People", "Reports"].map((label) => ({
  href: `#${label.toLowerCase()}`,
  label,
}));
const COMPANIES = [
  { id: "c1", label: "Acme Robotics" },
  { id: "c2", label: "Northwind Coffee" },
  { id: "c3", label: "Blue Fern Studio" },
];
const NOTES = [
  { id: "n1", title: "Import finished", detail: "312 transactions from QuickBooks", when: "2 min ago" },
  { id: "n2", title: "Scenario saved", detail: "Hire two engineers", when: "1 h ago", read: true },
];
const noop = () => {};

/** The letter each hole has on the page that shows it. */
export interface HeaderIds { readonly brand: string; readonly company: string; readonly nav: string; readonly presence?: string; readonly actions: string }
const DEFAULT_IDS: HeaderIds = { brand: "A", company: "B", nav: "C", presence: "P", actions: "D" };
/** Sample people with this company open (the app fills it from presence). */
const OTHERS = [{ id: "p1", name: "Jo Park" }, { id: "p2", name: "Lee Chen" }] as const;

/** `page` is the page's own address (e.g. "#timeline"). */
export const ForecastingHeader: Component<{ page: string; ids?: HeaderIds }> = (props) => {
  const ids = () => props.ids ?? DEFAULT_IDS;
  const [company, setCompany] = createHeld("company", "c1");
  const [mode, setMode] = createHeld<Mode>("mode", "dark");
  trackedEffect(() => loadGreyTheme(mode()));
  // The tabs are real links; the hash stands in for the app's router.
  const [hash, setHash] = createHeld("nav", location.hash);
  const onHash = () => setHash(() => location.hash);
  window.addEventListener("hashchange", onHash);
  onCleanup(() => window.removeEventListener("hashchange", onHash));
  return (
    <AppTopBar
      title={
        <BpHole id={ids().brand} name="brand" scope="every app" w="hugs">
          <TextLabel>thorcasting</TextLabel>
        </BpHole>
      }
      switcher={
        <BpHole id={ids().company} name="company" scope="this app only" w="hugs">
          <Picker label="Company" options={COMPANIES} picked={company()} onPick={(id) => setCompany(() => id)} />
        </BpHole>
      }
      nav={
        <BpHole id={ids().nav} name="page nav" scope="every app" w="grows">
          <NavTabs to="pages" label="Pages" items={PAGES} current={hash() || props.page} />
        </BpHole>
      }
      beforeActions={
        <BpHole id={ids().presence ?? "P"} name="here" scope="this app only" w="hugs">
          <AlsoHere others={OTHERS} />
        </BpHole>
      }
      actions={
        <BpHole id={ids().actions} name="actions" scope="own set" w="hugs">
          <TopBarActions
            notifications={{ items: NOTES, badgeCount: 1 }}
            mode={mode()}
            onModeChange={(m) => setMode(() => m)}
            onOpenSettings={noop}
            user={{ name: "Sam Rivera", email: "sam@example.com" }}
            onSignIn={noop}
            onSignOut={noop}
          />
        </BpHole>
      }
    />
  );
};

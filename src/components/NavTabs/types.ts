// ============================================
// NavTabs' data model — types only (Depth 0).
//
// Two jobs, two shapes, told apart by `to`. "pages" goes to an address, so
// every tab carries an `href` and nothing reports a click. "panels" switches
// what shows in place, so no tab carries an `href` and `onOpen` is required.
// A page tab with no address, or a panel strip nobody listens to, does not
// type-check.
// ============================================
import type { JSX } from "@solidjs/web";
import type { TabStatus } from "../Tabs/Tabs";

/** A page: the address IS its identity, as in `BottomTabBar`. */
export interface PageLink {
  readonly href: string;
  readonly label: string;
}

/** A tab that goes to a page. */
export interface PageTab extends PageLink {
  /** Quiet text after the label: a count ("(3)") or a shortcut. */
  readonly hint?: string;
  /** Present = the tab has a × (shown on hover or focus) that calls this. */
  readonly onClose?: () => void;
  /**
   * List the tab in the menu whatever the room, e.g. a tab the reader closed.
   * It still shows in the strip while it is the current page.
   */
  readonly menuOnly?: boolean;
  /** Present = the page cannot open now, and this says why. */
  readonly disabledReason?: string;
}

/** A drop-down of pages in the strip. Current when one of its pages is. */
export interface PageGroup {
  readonly label: string;
  readonly children: readonly PageLink[];
}

/** A tab that switches a panel in place. */
export interface PanelTab {
  readonly id: string;
  readonly label: string;
  /** Quiet text after the label: a count ("(3)") or a done mark ("✓"). */
  readonly hint?: string;
  /** A "!" mark after the label: the panel's data is partial or missing. */
  readonly status?: TabStatus;
  /** Dim the label, e.g. a group with nothing chosen. Never the open tab. */
  readonly muted?: boolean;
  /** An icon after the label, e.g. a chevron. */
  readonly iconEnd?: JSX.Element;
}

interface NavTabsBase {
  /** Accessible name of the strip, e.g. "Pages" or "Settings sections". */
  readonly label: string;
}

/** Go to a page. */
export interface PagesProps extends NavTabsBase {
  readonly to: "pages";
  readonly items: readonly (PageTab | PageGroup)[];
  /** The `href` of the open page. The app owns the rule that picks it. */
  readonly current: string;
  /** Text on the menu's trigger, e.g. "More". Default: the ⋮ glyph. */
  readonly overflowLabel?: string;
}

/** Switch a panel. */
export interface PanelsProps extends NavTabsBase {
  readonly to: "panels";
  readonly items: readonly PanelTab[];
  /** The `id` of the open panel. */
  readonly current: string;
  readonly onOpen: (id: string) => void;
}

export type NavTabsProps = PagesProps | PanelsProps;

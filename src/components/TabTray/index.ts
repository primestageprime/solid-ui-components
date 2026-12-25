import type { Component } from "solid-js";
import { createTabTray, type TabTrayDataProps } from "./TabTray";
import { createTabTrayBar, type TabTrayBarDataProps } from "./TabTrayBar";

/** A tab bar over a tinted tray; the active tab is a folder tab that opens into the tray. */
export const TabTray: Component<TabTrayDataProps> = createTabTray({});
/** A page's working column: tabs over their panel (the side region), 2026-12-21. */
export const SidePanel: Component<TabTrayDataProps> = createTabTray({});
/** The bottom bar of a TabTray by itself, for a page whose body is not one tray card. */
export const TabTrayBar: Component<TabTrayBarDataProps> = createTabTrayBar({});
export type { TabTrayDataProps, TabTrayOverrides } from "./TabTray";
export { createTabTray, trayTint } from "./TabTray";
export type {
	TabTrayBarDataProps,
	TabTrayBarOverrides,
	TabTrayTab,
} from "./TabTrayBar";
export { createTabTrayBar, TAB_TRAY_BAR_HEIGHT } from "./TabTrayBar";
export { TrayPinnedBox } from "./pinnedBox";
export type { TrayPinnedBoxProps } from "./pinnedBox";

import type { Component } from "solid-js";
import { createTabTray, type TabTrayDataProps } from "./TabTray";

/** A tab bar over a tinted tray; the active tab is a folder tab that opens into the tray. */
export const TabTray: Component<TabTrayDataProps> = createTabTray({});
/** A page's working column: tabs over their panel (the side region), 2026-12-21. */
export const SidePanel: Component<TabTrayDataProps> = createTabTray({});
export type {
	TabTrayDataProps,
	TabTrayOverrides,
	TabTrayTab,
} from "./TabTray";
export { createTabTray, TAB_TRAY_BAR_HEIGHT, trayTint } from "./TabTray";
export { TrayPinnedBox } from "./pinnedBox";
export type { TrayPinnedBoxProps } from "./pinnedBox";

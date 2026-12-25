import type { Component } from "solid-js";
import { createFolderTab, type FolderTabDataProps } from "./FolderTab";

/** One tab of a TabTray: a coloured dot and a label; the active one is a folder tab. */
export const FolderTab: Component<FolderTabDataProps> = createFolderTab({});
export type { FolderTabDataProps, FolderTabOverrides } from "./FolderTab";
export { createFolderTab } from "./FolderTab";

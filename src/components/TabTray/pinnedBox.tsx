// ============================================
// TrayPinnedBox — curried Box variant (Depth 1, zero CSS files)
// Tags: shows:panel, does:layout, role:container
// Composes the Layout Box (createBox) and TabTray's `trayTint`.
//
// A sticky cell inside a TabTray's tray: it sticks to the top of the scroll
// box (`position:sticky; top:0; z-index:2`) and paints the TRAY'S OWN TINT, so
// the rows that scroll under it are covered and it shows no box of its own
// (the Compare grid's pinned headers, owner 2026-12-09). The caller passes
// only the tab colour, as data; the box paints `trayTint(color)`. Approved by
// the owner 2026-12-09.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { type BoxDataProps, createBox } from "../Layout";
import { trayTint } from "./TabTray";

const StickyBox = createBox({
	style: { position: "sticky", top: "0", "z-index": "2" },
});

/** Props of `TrayPinnedBox`: a Box's data props without `style`, plus the
 *  active tab's colour. */
export type TrayPinnedBoxProps = Omit<BoxDataProps, "style"> & {
	/** The tray's tab colour, the same one the TabTray tab carries. */
	color: string;
};

/** A sticky box that paints the tray tint of `color` (the data-driven paint
 *  bridge: the only style it sets at run time is that one background). */
export const TrayPinnedBox: Component<TrayPinnedBoxProps> = (props) => {
	const [local, rest] = splitProps(props, ["color"]);
	const tint = (): JSX.CSSProperties => ({ background: trayTint(local.color) });
	return <StickyBox {...rest} style={tint()} />;
};

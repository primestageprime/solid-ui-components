// ============================================
// FolderTab — Atomic (Depth 1)
// Tags: shows:tabs, does:select, role:control
// Owns FolderTab.css; no component imports.
//
// One tab of a `TabTray`: a square dot in the tab's own colour, then the
// label. The active tab is a folder tab: rounded top corners, the tray tint
// as its fill, a 2px line in its colour along its top and 1px lines down its
// sides, and NO bottom line, so it opens into the tray below it.
//
// `opens="up"` mirrors it for a tab bar UNDER its tray (TabTray
// `placement="bottom"`): rounded bottom corners, lines down its sides and
// along its bottom, no top line, and the tray card's ground as its fill. It
// covers the card's bottom border by 1px, so it hangs from the card.
//
// The tab and the active tab are both 40px tall. The active tab paints over
// the bar's bottom line, so the bar line breaks where the tab opens, and its
// side lines end on that line.
//
// The colour reaches the CSS through one custom property,
// `--sui-folder-tab-color` (the data-driven paint bridge). No motion: no
// transition, no hover preview. Hover brightens the text only.
// ============================================
import { trackedEffect, attrValue, mergeProps, onMount, splitProps } from "../../internal/solid-compat";
import { ownedRef, onCleanup } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { join } from "../../fn";
import "./FolderTab.css";

export interface FolderTabProps
	extends Omit<
		JSX.ButtonHTMLAttributes<HTMLButtonElement>,
		"children" | "color" | "role" | "aria-selected"
	> {
	/** The tab's text. */
	label: string;
	/** The tab's own colour: its dot, and its folder lines when active. */
	color: string;
	/** The open tab. Gets the folder shape and the only tab stop. */
	active?: boolean;
	/**
	 * Which way the open tab opens: `"down"` into a tray below the bar (the
	 * default), or `"up"` into a card above it, for a bar under its tray.
	 */
	opens?: "down" | "up";
}

/** Scroll the tab's own bar until the tab is in its middle. It moves the bar
 *  only, never the page, and it does nothing to a bar that does not scroll. */
const centerInBar = (tab: HTMLElement): void => {
	const bar = tab.closest<HTMLElement>('[role="tablist"]');
	if (bar === null || bar.scrollWidth <= bar.clientWidth) return;
	const barBox = bar.getBoundingClientRect();
	const tabBox = tab.getBoundingClientRect();
	bar.scrollLeft +=
		tabBox.left + tabBox.width / 2 - (barBox.left + barBox.width / 2);
};

const FolderTabBase: Component<FolderTabProps> = (props) => {
	let tab: HTMLButtonElement | undefined;
	// The open tab comes into view when it opens, when the font arrives, and when
	// the screen changes size (a phone that turns).
	const show = (): void => {
		if (tab !== undefined && props.active) centerInBar(tab);
	};
	trackedEffect(show);
	onMount(() => {
		requestAnimationFrame(show);
		document.fonts?.ready.then(show);
		window.addEventListener("resize", show);
		onCleanup(() => window.removeEventListener("resize", show));
	});
	const [local, others] = splitProps(props, [
		"label",
		"color",
		"active",
		"opens",
		"class",
		"ref",
	]);
	const classes = () =>
		join(" ", [
			"sui-folder-tab",
			...(local.active ? ["sui-folder-tab--active"] : []),
			...(local.opens === "up" ? ["sui-folder-tab--opens-up"] : []),
			...(local.class ? [local.class] : []),
		]);
	return (
		<button
			ref={ownedRef((el) => {
				tab = el;
				if (typeof local.ref === "function") local.ref(el);
			})}
			type="button"
			role="tab"
			aria-selected={attrValue(local.active ? "true" : "false")}
			tabindex={local.active ? 0 : -1}
			class={classes()}
			style={{ "--sui-folder-tab-color": local.color }}
			{...others}
		>
			<span class="sui-folder-tab__dot" aria-hidden="true" />
			<span class="sui-folder-tab__label">{local.label}</span>
		</button>
	);
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type FolderTabOverrides = Pick<FolderTabProps, never>;

/** Props that remain available to consumers of a curried FolderTab variant. */
export type FolderTabDataProps = Omit<FolderTabProps, keyof FolderTabOverrides>;

export function createFolderTab(
	defaults: Partial<FolderTabOverrides>,
): Component<FolderTabDataProps> {
	return (props) => <FolderTabBase {...mergeProps(defaults, props)} />;
}

// ============================================
// TabTray — Composite (Depth 2)
// Tags: shows:tabs, does:select, does:navigate, role:container
// Owns zero CSS files and zero inline style={{}} (STYLE_GUIDE Layout Purity —
// composes Primitives only). The paint that follows the active tab goes
// through Surface's `bg` / `borderColor` and FolderTab's `color`.
//
// A tab bar over a tinted tray. The active tab is a folder tab that opens
// into the tray, so the tab and the tray read as one surface:
//
//   [lead…] │ LABEL [tab] [tab] [tab] ·········· [summary]
//   ┌──────────────────────────────────────────────────────┐
//   │ children (the tray: the active tab's colour at 13%)  │
//   └──────────────────────────────────────────────────────┘
//
//   * The bar is 40px, on the page background, with NO top line. A 1px line
//     in the active colour runs along its bottom; the active tab covers it.
//   * `lead` tabs come first and a short vertical rule sets them off.
//   * The tray fills the remaining height and holds `children` in a 12px-gap
//     column.
//   * `bleed` spans the bar and the tray edge to edge inside `AppMain padded`
//     (padding 16px 20px) and keeps the tab row aligned with the page
//     padding. The tray also reaches the page bottom.
//
// `placement="bottom"` puts the bar UNDER the tray, as a spreadsheet does:
//
//   ┌──────────────────────────────────────────────────────┐
//   │ children (a card, bordered in the active tab's colour)│
//   └──────────┐      ┌──────────────────────────────────────┘
//   [lead…] │ LABEL [tab] [tab] ·········· [summary]
//
//   * The tray is a card: the raised ground, a 1px border in the active
//     tab's colour, rounded corners. Nothing above it but the page.
//   * The bar has no line of its own. The open tab hangs from the card
//     (FolderTab `opens="up"`) and breaks the card's bottom border.
//   * `bleed` does not apply: the card keeps the page padding.
//   * A theme may cut the card's bottom right corner. When the open tab reaches
//     that corner (a narrow window), the card keeps it whole, so no gap opens
//     between the card and its tab.
//
// The bar is its own part (`TabTrayBar.tsx`), so a page can draw it without a
// tray. TabTray draws that same part.
//
// Keyboard: one tablist (lead + tabs). Arrow keys move the focus, Home/End
// go to the ends, Enter/Space select. No motion anywhere.
// ============================================
import { effectOn, attrValue, mergeProps, onMount, splitProps } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { observeSize } from "../../internal/dom/observeSize";
import { FillColumnFlush } from "../Layout";
import { Surface } from "../Surface/Surface";
import { activeTabColor, type TabTrayBarProps, TrayBar } from "./TabTrayBar";

/** The tray tint for a colour: the theme's share of it over the tray's ground
 *  (`--sui-tray-scope-*`; the same value as the open tab's fill in the folder-tab
 *  themes). Exported so a pinned element inside the tray (a sticky header) can
 *  paint the tray's own colour. */
export const trayTint = (color: string): string =>
	`color-mix(in srgb, ${color} var(--sui-tray-scope-share), var(--sui-tray-scope-ground))`;

/** The fill of a tray over its bar: a card, with the theme's share of the open
 *  tab's colour. It matches a panel of that scope (Surface's `scope`). */
const cardTint = (color: string): string =>
	`color-mix(in srgb, ${color} var(--sui-panel-scope-share), var(--sui-card-bg, var(--sui-bg-secondary)))`;

// The tray's corner is the theme's (`--sui-tray-radius`); a rounded tray stands
// a quarter of its radius off the bar and keeps its content half a radius in.
const TRAY_STYLE: JSX.CSSProperties = {
	border: "0",
	"border-radius": "var(--sui-tray-radius)",
	"margin-top": "calc(var(--sui-tray-radius) / 4)",
	padding:
		"var(--sui-space-2) calc(var(--sui-tray-radius) / 2) calc(var(--sui-tray-radius) / 2)",
	flex: "1 1 auto",
	"min-height": "0",
};
const BLEED_TRAY_STYLE: JSX.CSSProperties = {
	...TRAY_STYLE,
	margin: "0 -20px -16px",
	padding: "var(--sui-space-3) var(--sui-space-5) var(--sui-space-4)",
};

// BOTTOM: the tray is a card that fills what is left above the bar.
const BOTTOM_TRAY_STYLE: JSX.CSSProperties = {
	flex: "1 1 auto",
	"min-height": "0",
};

/** The end of the card's bottom edge that a cut may take, px: the largest panel
 *  cut (12px) and room for the tab's own line. */
const CORNER_ROOM_PX = 16;

/** Does the open tab reach the corner at the end of the card's bottom edge? */
const tabAtCorner = (card: HTMLElement): boolean => {
	const tab = card.parentElement?.querySelector('[role="tablist"] .sui-folder-tab--active');
	const box = card.getBoundingClientRect();
	return tab != null && box.width > 0 && tab.getBoundingClientRect().right > box.right - CORNER_ROOM_PX;
};

export interface TabTrayProps extends TabTrayBarProps {
	/** Span the bar and the tray edge to edge inside `AppMain padded`. Top placement only. */
	bleed?: boolean;
	/**
	 * Where the bar sits: `"top"` over a tinted tray (the default), or
	 * `"bottom"` under a card tray that the open tab hangs from.
	 */
	placement?: "top" | "bottom";
	/** The tray body. */
	children?: JSX.Element;
}

const TabTrayBase: Component<TabTrayProps> = (rawProps) => {
	const [local, barProps] = splitProps(rawProps, ["bleed", "placement", "children"]);
	const activeColor = (): string => activeTabColor(barProps);
	const bottom = (): boolean => local.placement === "bottom";
	const [atCorner, setAtCorner] = createSignal(false);
	const watchCorner = (card: HTMLElement): void => {
		const measure = (): void => void setAtCorner(tabAtCorner(card));
		effectOn(() => [barProps.value, barProps.tabs, barProps.lead], measure);
		onMount(() => {
			onCleanup(observeSize(card, measure));
			document.fonts?.ready.then(measure);
			// On a phone the bar scrolls sideways, and the tab moves with it.
			const list = card.parentElement?.querySelector('[role="tablist"]');
			list?.addEventListener("scroll", measure, { passive: true });
			onCleanup(() => list?.removeEventListener("scroll", measure));
		});
	};
	const bar = (): JSX.Element => (
		<TrayBar {...barProps} placement={bottom() ? "bottom" : "top"} bleed={local.bleed} />
	);

	return (
		<FillColumnFlush data-tab-tray="" data-tab-tray-placement={attrValue(bottom() ? "bottom" : "top")}>
			<Show
				when={bottom()}
				fallback={
					<>
						{bar()}
						<Surface
							role="tabpanel"
							padding="none"
							radius="none"
							direction="column"
							gap="md"
							bg={trayTint(activeColor())}
							style={local.bleed ? BLEED_TRAY_STYLE : TRAY_STYLE}
						>
							{local.children}
						</Surface>
					</>
				}
			>
				<Surface
					ref={ownedRef(watchCorner)}
					data-tab-at-corner={attrValue(atCorner() ? "" : undefined)}
					role="tabpanel"
					padding="md"
					radius="md"
					direction="column"
					gap="md"
					bg={cardTint(activeColor())}
					borderColor={`var(--sui-card-line, ${activeColor()})`}
					style={BOTTOM_TRAY_STYLE}
				>
					{local.children}
				</Surface>
				{bar()}
			</Show>
		</FillColumnFlush>
	);
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type TabTrayOverrides = Pick<TabTrayProps, never>;

/** Props that remain available to consumers of a curried TabTray variant. */
export type TabTrayDataProps = Omit<TabTrayProps, keyof TabTrayOverrides>;

export function createTabTray(
	defaults: Partial<TabTrayOverrides>,
): Component<TabTrayDataProps> {
	return (props) => <TabTrayBase {...mergeProps(defaults, props)} />;
}

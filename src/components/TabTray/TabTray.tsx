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
//
// Keyboard: one tablist (lead + tabs). Arrow keys move the focus, Home/End
// go to the ends, Enter/Space select. No motion anywhere.
// ============================================
import {
	type Component,
	createMemo,
	createSignal,
	For,
	type JSX,
	mergeProps,
	onCleanup,
	onMount,
	Show,
	splitProps,
} from "solid-js";
import { filter, find, findIndex, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { TAB_TRAY_MORE_RESERVE_PX, tabTrayVisible } from "./fold";
import { createDivider } from "../Divider";
import { FolderTab } from "../FolderTab";
import { createBox, createRow, FillColumnFlush, GrowBox } from "../Layout";
import { SectionLabel } from "../Section";
import { Surface } from "../Surface/Surface";

/** The bar's default height in px. The bar is as tall as one tab
 *  (`--sui-tab-height`: 40px in the hand themes, 32px in Material 3, owner
 *  2026-12-18: no space above and below the tabs). */
export const TAB_TRAY_BAR_HEIGHT = 40;
const BAR_HEIGHT = `var(--sui-tab-height, ${TAB_TRAY_BAR_HEIGHT}px)`;

/** One tab: a stable id, its text, and its own colour. */
export interface TabTrayTab {
	id: string;
	label: string;
	color: string;
}

/** The tray tint for a colour: the theme's share of it over the tray's ground
 *  (`--sui-tray-scope-*`; the same value as the open tab's fill in the folder-tab
 *  themes). Exported so a pinned element inside the tray (a sticky header) can
 *  paint the tray's own colour. */
export const trayTint = (color: string): string =>
	`color-mix(in srgb, ${color} var(--sui-tray-scope-share), var(--sui-tray-scope-ground))`;

// AppMain padded is 16px 20px (Layout.css); bleed cancels it.
const BAR_STYLE: JSX.CSSProperties = {
	height: BAR_HEIGHT,
	"box-sizing": "border-box",
	"border-width": "0 0 var(--sui-tab-border-width) 0",
	"white-space": "nowrap",
	"flex-shrink": "0",
};
const BLEED_BAR_STYLE: JSX.CSSProperties = {
	...BAR_STYLE,
	margin: "0 -20px",
	padding: "0 20px",
};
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

// BOTTOM: the bar is the tabs' height with no line and no ground; the tray is a
// card that fills what is left above it.
const BOTTOM_BAR_STYLE: JSX.CSSProperties = {
	...BAR_STYLE,
	"border-width": "0",
	padding: "0 var(--sui-space-2)",
};
const BOTTOM_TRAY_STYLE: JSX.CSSProperties = {
	flex: "1 1 auto",
	"min-height": "0",
};

/** The rule after the lead tabs: 20px, centred, 10px before and 12px after. */
const LeadRule = createDivider({
	orientation: "vertical",
	style: {
		height: "20px",
		"min-height": "0",
		"align-self": "center",
		margin: "0 var(--sui-space-3) 0 var(--sui-space-2-5)",
	},
});

/** Where the label before the tabs ("Builders") sits on the bar. Its type is
 *  SUI's SectionLabel (small, uppercase, muted). */
const TAB_TRAY_LABEL_PLACE: JSX.CSSProperties = {
	"align-self": "center",
	"margin-right": "var(--sui-space-2-5)",
};

/** OVERFLOW: the main tabs' region, which may shrink and clips what it cannot hold. */
const TabsRegion = createRow({
	align: "start",
	style: { flex: "1 1 0", "min-width": "0", overflow: "hidden" },
});
/** OVERFLOW: an off-screen row that lays out every main tab at its natural width. */
const MeasureRow = createRow({
	style: {
		position: "absolute",
		visibility: "hidden",
		"pointer-events": "none",
		width: "max-content",
		height: "0",
		overflow: "hidden",
		"white-space": "nowrap",
	},
});
/** OVERFLOW: one measured tab. */
const MeasureCell = createBox({ style: { flex: "0 0 auto" } });
/** OVERFLOW: the "+N" trigger's place on the bar, centred. */
const MorePlace = createBox({ style: { "align-self": "center", flex: "0 0 auto" } });

/** The right-hand summary: muted 13px, centred on the bar. */
const SummaryRow = createRow({
	align: "center",
	style: {
		height: BAR_HEIGHT,
		color: "var(--sui-text-muted)",
		"font-size": "13px",
	},
});

export interface TabTrayProps {
	/** Tabs before the rule, e.g. one "Compare" tab. */
	lead?: readonly TabTrayTab[];
	/** A small uppercase label before `tabs`, e.g. "Builders". */
	label?: string;
	/** The main tabs. */
	tabs: readonly TabTrayTab[];
	/** The active tab's id (in `lead` or `tabs`). */
	value: string;
	/** Called with a tab's id when the person picks it. */
	onChange: (id: string) => void;
	/** Right-aligned text on the bar. */
	summary?: JSX.Element;
	/** Span the bar and the tray edge to edge inside `AppMain padded`. Top placement only. */
	bleed?: boolean;
	/**
	 * Where the bar sits: `"top"` over a tinted tray (the default), or
	 * `"bottom"` under a card tray that the open tab hangs from.
	 */
	placement?: "top" | "bottom";
	/**
	 * Keep the bar on one line: the main tabs that do not fit go into a "+N"
	 * menu at the end of the row, and the open tab always shows.
	 */
	overflow?: boolean;
	/** The tablist's accessible name. Default "Tabs". */
	"aria-label"?: string;
	/** The tray body. */
	children?: JSX.Element;
}

const TAB_ID_ATTR = "data-tab-tray-id";

/** Where a key moves the focus to, from tab `here` of `count`. */
const focusTarget = (
	key: string,
	here: number,
	count: number,
): number | undefined =>
	new Map([
		["ArrowRight", here + 1],
		["ArrowDown", here + 1],
		["ArrowLeft", here - 1],
		["ArrowUp", here - 1],
		["Home", 0],
		["End", count - 1],
	]).get(key);

const PICK_KEYS = new Set(["Enter", " "]);

/** Arrow / Home / End move the focus along the tablist; Enter / Space pick. */
const handleKeyDown =
	(pick: (id: string) => void) =>
	(event: KeyboardEvent & { currentTarget: HTMLDivElement }): void => {
		const tabs = Array.from(
			event.currentTarget.querySelectorAll<HTMLButtonElement>(
				`[${TAB_ID_ATTR}]`,
			),
		);
		const here = tabs.indexOf(document.activeElement as HTMLButtonElement);
		if (here < 0) return;
		const target = focusTarget(event.key, here, tabs.length);
		if (target !== undefined) {
			event.preventDefault();
			tabs[(target + tabs.length) % tabs.length]?.focus();
		} else if (PICK_KEYS.has(event.key)) {
			event.preventDefault();
			const id = tabs[here]?.getAttribute(TAB_ID_ATTR);
			if (id != null) pick(id);
		}
	};

const TabTrayBase: Component<TabTrayProps> = (rawProps) => {
	const props = mergeProps({ "aria-label": "Tabs" }, rawProps);
	const [local] = splitProps(props, [
		"lead",
		"label",
		"tabs",
		"value",
		"onChange",
		"summary",
		"bleed",
		"placement",
		"overflow",
		"aria-label",
		"children",
	]);

	const activeColor = createMemo(
		() =>
			find(
				(tab) => tab.id === local.value,
				[...(local.lead ?? []), ...local.tabs],
			)?.color ?? "var(--sui-border)",
	);

	const bottom = (): boolean => local.placement === "bottom";

	const renderTab = (tab: TabTrayTab): JSX.Element => (
		<FolderTab
			label={tab.label}
			color={tab.color}
			active={tab.id === local.value}
			opens={local.placement === "bottom" ? "up" : "down"}
			data-tab-tray-id={tab.id}
			onClick={() => local.onChange(tab.id)}
		/>
	);

	// OVERFLOW: every main tab's natural width, the room the tabs have, and the
	// tabs that stay on the bar. Without `overflow` every tab stays.
	const [widths, setWidths] = createSignal<readonly number[]>([]);
	const [room, setRoom] = createSignal(0);
	const cells: HTMLElement[] = [];
	const measure = (): void => {
		setWidths(map((i: number) => cells[i]?.offsetWidth ?? 0, map((_t: TabTrayTab, i: number) => i, local.tabs)));
	};
	const visible = createMemo((): readonly TabTrayTab[] => {
		if (local.overflow !== true) return local.tabs;
		const indices = tabTrayVisible({
			room: room(),
			widths: widths(),
			reserve: TAB_TRAY_MORE_RESERVE_PX,
			active: findIndex((t: TabTrayTab) => t.id === local.value, local.tabs),
		});
		return indices === null
			? local.tabs
			: map((i: number) => local.tabs[i] as TabTrayTab, indices);
	});
	const folded = createMemo(() =>
		filter((t: TabTrayTab) => !visible().includes(t), local.tabs),
	);
	const moreItems = (): [PopoverMenuItem, ...PopoverMenuItem[]] | null => {
		const items = map((t: TabTrayTab) => ({ id: t.id, label: t.label }), folded());
		return items.length === 0 ? null : (items as [PopoverMenuItem, ...PopoverMenuItem[]]);
	};
	const measureRegion = (el: HTMLElement): void => {
		onMount(() => {
			measure();
			setRoom(el.clientWidth);
			onCleanup(observeSize(el, (size) => {
				measure();
				setRoom(size.width);
			}));
			document.fonts?.ready.then(measure);
		});
	};
	const mainTabs = (): JSX.Element => (
		<Show when={local.overflow} fallback={<For each={local.tabs}>{renderTab}</For>}>
			<TabsRegion ref={measureRegion} data-tab-tray-region="">
				<For each={visible()}>{renderTab}</For>
				<Show when={moreItems()}>
					{(items) => (
						<MorePlace>
							<PopoverMenu
								trigger={`+${folded().length}`}
								triggerLabel={`${folded().length} more tabs`}
								triggerStyle="nav"
								items={items()}
								onSelect={(id) => local.onChange(id)}
								align="left"
								size="sm"
							/>
						</MorePlace>
					)}
				</Show>
			</TabsRegion>
		</Show>
	);
	const measurer = (): JSX.Element => (
		<Show when={local.overflow}>
			<MeasureRow aria-hidden="true" inert data-tab-tray-measure="">
				<For each={local.tabs}>
					{(tab, i) => (
						<MeasureCell ref={(el: HTMLElement) => (cells[i()] = el)}>
							<FolderTab
								label={tab.label}
								color={tab.color}
								active={tab.id === local.value}
								opens={local.placement === "bottom" ? "up" : "down"}
								tabIndex={-1}
							/>
						</MeasureCell>
					)}
				</For>
			</MeasureRow>
		</Show>
	);

	const bar = (): JSX.Element => (
		<Surface
			role="tablist"
			aria-label={local["aria-label"]}
			padding="none"
			radius="none"
			direction="row"
			align="start"
			bg={bottom() ? "transparent" : "var(--sui-bg-primary)"}
			borderColor={bottom() ? "transparent" : activeColor()}
			style={bottom() ? BOTTOM_BAR_STYLE : local.bleed ? BLEED_BAR_STYLE : BAR_STYLE}
			onKeyDown={handleKeyDown(local.onChange)}
		>
			<For each={local.lead ?? []}>{renderTab}</For>
			<Show when={(local.lead ?? []).length > 0}>
				<LeadRule />
			</Show>
			<Show when={local.label}>
				<SectionLabel style={TAB_TRAY_LABEL_PLACE}>{local.label}</SectionLabel>
			</Show>
			{mainTabs()}
			<Show when={!local.overflow}>
				<GrowBox />
			</Show>
			<Show when={local.summary}>
				<SummaryRow>{local.summary}</SummaryRow>
			</Show>
		</Surface>
	);

	return (
		<FillColumnFlush data-tab-tray="" data-tab-tray-placement={bottom() ? "bottom" : "top"}>
			{measurer()}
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
					role="tabpanel"
					padding="md"
					radius="md"
					direction="column"
					gap="md"
					bg="var(--sui-bg-secondary)"
					borderColor={activeColor()}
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

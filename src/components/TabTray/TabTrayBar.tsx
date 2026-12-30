// ============================================
// TabTrayBar — Composite (Depth 2)
// Tags: shows:tabs, does:select, does:navigate
// Owns zero CSS files. The bar of a TabTray, by itself:
//
//   [lead…] │ LABEL [tab] [tab] [tab] ·········· [summary]
//
// TabTray draws this part, so there is one bar. Use `TabTrayBar` for a page
// whose tabs run along the bottom and whose body is not one tray card: its tabs
// stand exactly where the tabs of a `placement="bottom"` TabTray stand.
//
// Keyboard: one tablist (lead + tabs). Arrow keys move the focus, Home/End go
// to the ends, Enter/Space select.
// ============================================
import { attrValue, mergeProps, onMount } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { filter, find, findIndex, map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { createDivider } from "../Divider";
import { FolderTab } from "../FolderTab";
import { createBox, createRow, GrowBox } from "../Layout";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { SectionLabel } from "../Section";
import { Surface } from "../Surface/Surface";
import { TAB_TRAY_MORE_RESERVE_PX, tabTrayVisible } from "./fold";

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
// BOTTOM: the bar is the tabs' height with no line and no ground.
const BOTTOM_BAR_STYLE: JSX.CSSProperties = {
	...BAR_STYLE,
	"border-width": "0",
	padding: "0 var(--sui-space-2)",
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

export interface TabTrayBarProps {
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
	/**
	 * Keep the bar on one line: the main tabs that do not fit go into a "+N"
	 * menu at the end of the row, and the open tab always shows.
	 */
	overflow?: boolean;
	/** The tablist's accessible name. Default "Tabs". */
	"aria-label"?: string;
}

/** The bar's place: TabTray sets it. Not public. */
interface TrayBarProps extends TabTrayBarProps {
	placement: "top" | "bottom";
	bleed?: boolean | undefined;
}

/** The open tab's colour, or the theme's border when no tab is open. */
export const activeTabColor = (
	props: Pick<TabTrayBarProps, "lead" | "tabs" | "value">,
): string =>
	find((tab) => tab.id === props.value, [...(props.lead ?? []), ...props.tabs])
		?.color ?? "var(--sui-border)";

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

/** The bar in either place. `TabTray` draws it over or under its tray. */
export const TrayBar: Component<TrayBarProps> = (props) => {
	const bottom = (): boolean => props.placement === "bottom";

	const renderTab = (tab: TabTrayTab): JSX.Element => (
		<FolderTab
			label={tab.label}
			color={tab.color}
			active={tab.id === props.value}
			opens={props.placement === "bottom" ? "up" : "down"}
			data-tab-tray-id={attrValue(tab.id)}
			onClick={() => props.onChange(tab.id)}
		/>
	);

	// OVERFLOW: every main tab's natural width, the room the tabs have, and the
	// tabs that stay on the bar. Without `overflow` every tab stays.
	const [widths, setWidths] = createSignal<readonly number[]>([]);
	const [room, setRoom] = createSignal(0);
	const cells: HTMLElement[] = [];
	const measure = (): void => {
		setWidths(map((i: number) => cells[i]?.offsetWidth ?? 0, map((_t: TabTrayTab, i: number) => i, props.tabs)));
	};
	const visible = createMemo((): readonly TabTrayTab[] => {
		if (props.overflow !== true) return props.tabs;
		const indices = tabTrayVisible({
			room: room(),
			widths: widths(),
			reserve: TAB_TRAY_MORE_RESERVE_PX,
			active: findIndex((t: TabTrayTab) => t.id === props.value, props.tabs),
		});
		return indices === null
			? props.tabs
			: map((i: number) => props.tabs[i] as TabTrayTab, indices);
	});
	const folded = createMemo(() =>
		filter((t: TabTrayTab) => !visible().includes(t), props.tabs),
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
		<Show when={props.overflow} fallback={<For each={props.tabs}>{renderTab}</For>}>
			<TabsRegion ref={ownedRef(measureRegion)} data-tab-tray-region="">
				<For each={visible()}>{renderTab}</For>
				<Show when={moreItems()}>
					{(items) => (
						<MorePlace>
							<PopoverMenu
								trigger={`+${folded().length}`}
								triggerLabel={`${folded().length} more tabs`}
								triggerStyle="nav"
								items={items()}
								onSelect={(id) => props.onChange(id)}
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
		<Show when={props.overflow}>
			<MeasureRow aria-hidden="true" inert data-tab-tray-measure="">
				<For each={props.tabs}>
					{(tab, i) => (
						<MeasureCell ref={ownedRef((el: HTMLElement) => (cells[i()] = el))}>
							<FolderTab
								label={tab.label}
								color={tab.color}
								active={tab.id === props.value}
								opens={props.placement === "bottom" ? "up" : "down"}
								tabindex={-1}
							/>
						</MeasureCell>
					)}
				</For>
			</MeasureRow>
		</Show>
	);

	return (
		<>
			{measurer()}
			<Surface
				role="tablist"
				aria-label={attrValue(props["aria-label"] ?? "Tabs")}
				padding="none"
				radius="none"
				direction="row"
				align="start"
				bg={bottom() ? "transparent" : "var(--sui-bg-primary)"}
				borderColor={bottom() ? "transparent" : activeTabColor(props)}
				style={bottom() ? BOTTOM_BAR_STYLE : props.bleed ? BLEED_BAR_STYLE : BAR_STYLE}
				onKeyDown={handleKeyDown(props.onChange)}
			>
				<For each={props.lead ?? []}>{renderTab}</For>
				<Show when={(props.lead ?? []).length > 0}>
					<LeadRule />
				</Show>
				<Show when={props.label}>
					<SectionLabel style={TAB_TRAY_LABEL_PLACE}>{props.label}</SectionLabel>
				</Show>
				{mainTabs()}
				<Show when={!props.overflow}>
					<GrowBox />
				</Show>
				<Show when={props.summary}>
					<SummaryRow>{props.summary}</SummaryRow>
				</Show>
			</Surface>
		</>
	);
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type TabTrayBarOverrides = Pick<TabTrayBarProps, never>;

/** Props that remain available to consumers of a curried TabTrayBar variant. */
export type TabTrayBarDataProps = Omit<TabTrayBarProps, keyof TabTrayBarOverrides>;

export function createTabTrayBar(
	defaults: Partial<TabTrayBarOverrides>,
): Component<TabTrayBarDataProps> {
	return (props) => <TrayBar {...mergeProps(defaults, props)} placement="bottom" />;
}

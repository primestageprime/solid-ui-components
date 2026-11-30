// ============================================
// SeriesTile — Composite (Depth 2), zero CSS.
// Tags: shows:card, shows:sparkline, data:time-series, does:select, does:click
// Composes CardSurface's shape (Surface, `active` while kept) + NarrowStack +
// SpreadRow + ClusterRow + SmallCheckbox + TextLabel + TextSublabel +
// WarningBadge / ViolationBadge / InfoBadge + MonoValue.
//
// One series in a grid of them: a heading (name, then a sublabel such as
// label · unit), an optional flag at the top right, the chart the caller
// passes as `children` (a `BandedSparkline`, usually), and a foot of short
// stats. A keep checkbox picks the tile into a set; `onOpen` makes the whole
// tile open a closer look (click, or Enter / Space with focus on it), except a
// click on the checkbox, which only keeps.
// ============================================
import { For, type JSX, Match, Show, Switch } from "solid-js";
import type { Component } from "solid-js";
import { InfoBadge, ViolationBadge, WarningBadge } from "../Badge/variants";
import { SmallCheckbox } from "../Checkbox/variants";
import { ClusterRow, NarrowStack, SpreadRow } from "../Layout/variants";
import { Surface } from "../Surface/Surface";
import { MonoValue, TextLabel, TextSublabel } from "../Text/variants";

/** A flag at the tile's top right. `violation` for a hard limit crossed, `warning` for a soft one, `info` for a note (no data). */
export interface SeriesTileFlag {
	label: string;
	tone: "violation" | "warning" | "info";
}

/** One stat in the foot: a short label and its formatted value. */
export interface SeriesTileStat {
	label: string;
	value: string;
}

export interface SeriesTileProps {
	/** The series' name, the tile's heading. */
	title: string;
	/** A second line under the heading (label · unit). */
	subtitle?: string;
	flag?: SeriesTileFlag;
	/** Provided, a keep checkbox sits before the heading and the tile reads as active while kept. */
	kept?: boolean;
	onKeptChange?: (kept: boolean) => void;
	/** The checkbox's accessible name. Default `Keep <title>`. */
	keepLabel?: string;
	/** Provided, the tile is a button that opens a closer look. */
	onOpen?: () => void;
	stats?: readonly SeriesTileStat[];
	/** The chart. */
	children?: JSX.Element;
}

/** True when a click landed on the keep control, which keeps and does not open. */
const onControl = (target: EventTarget | null): boolean =>
	target instanceof Element && target.closest("label, input") !== null;

export const SeriesTile: Component<SeriesTileProps> = (props) => {
	const open = (e: MouseEvent) => {
		if (!props.onOpen || onControl(e.target)) return;
		props.onOpen();
	};
	const key = (e: KeyboardEvent) => {
		if (!props.onOpen || onControl(e.target)) return;
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			props.onOpen();
		}
	};
	return (
		<Surface
			padding="md"
			radius="md"
			direction="column"
			gap="sm"
			interactive={props.onOpen !== undefined}
			active={props.kept === true}
			role={props.onOpen ? "button" : undefined}
			tabIndex={props.onOpen ? 0 : undefined}
			aria-label={props.onOpen ? `Open ${props.title}` : undefined}
			onClick={open}
			onKeyDown={key}
		>
			<SpreadRow>
				<ClusterRow>
					<Show when={props.onKeptChange}>
						<SmallCheckbox
							checked={props.kept === true}
							aria-label={props.keepLabel ?? `Keep ${props.title}`}
							onCheckedChange={(v) => props.onKeptChange?.(v)}
						/>
					</Show>
					<NarrowStack>
						<TextLabel>{props.title}</TextLabel>
						<Show when={props.subtitle}>
							<TextSublabel>{props.subtitle}</TextSublabel>
						</Show>
					</NarrowStack>
				</ClusterRow>
				<Show when={props.flag}>
					{(f) => (
						<Switch>
							<Match when={f().tone === "violation"}>
								<ViolationBadge label={f().label} />
							</Match>
							<Match when={f().tone === "warning"}>
								<WarningBadge label={f().label} />
							</Match>
							<Match when={f().tone === "info"}>
								<InfoBadge label={f().label} />
							</Match>
						</Switch>
					)}
				</Show>
			</SpreadRow>
			{props.children}
			<Show when={(props.stats?.length ?? 0) > 0}>
				<SpreadRow>
					<For each={props.stats}>
						{(s) => (
							<ClusterRow>
								<TextSublabel>{s.label}</TextSublabel>
								<MonoValue>{s.value}</MonoValue>
							</ClusterRow>
						)}
					</For>
				</SpreadRow>
			</Show>
		</Surface>
	);
};

// ============================================
// IconLabel — Composite (Depth 2). Owns IconLabel.css; composes Tooltip.
// Tags: shows:icon, shows:text, does:hover, role:inline
//
// A name with a leading icon: `(icon) Name`. The row aligns on the text
// baseline and only the icon is centred, so the NAME sets the baseline: the
// label sits on the line of the text beside it in a baseline row (e.g.
// TitledTimeRangeHeader). The name ellipsises; the icon never shrinks.
//
// `tooltip` makes the whole label a hover target (SUI Tooltip, span trigger).
// `class` goes on the root, which is the tooltip's trigger when there is one,
// so a layout class (a flex item's, a table cell's) lands on the element in
// the parent's flow.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Tooltip } from "../Tooltip/Tooltip";
import "./IconLabel.css";

export interface IconLabelProps {
	/** The leading icon (an SVG or an Icon). It takes the text colour. */
	icon: JSX.Element;
	/** The icon's own accessible name, e.g. "Car carrier". Leave it out for a decorative icon. */
	iconLabel?: string;
	/** The name: text, or a link. */
	children: JSX.Element;
	/** Hover text for the whole label. */
	tooltip?: JSX.Element | string;
	/** Delay before the tooltip opens, ms. Default: Tooltip's own. */
	tooltipDelay?: number;
	/** A class on the root (the tooltip trigger when there is a tooltip). */
	class?: string;
}

export const IconLabel = (props: IconLabelProps): JSX.Element => {
	const rootClass = () => `sui-icon-label${props.class ? ` ${props.class}` : ""}`;
	const inner = () => (
		<>
			<Show
				when={props.iconLabel}
				fallback={
					<span class="sui-icon-label__icon" aria-hidden="true">
						{props.icon}
					</span>
				}
			>
				{(name) => (
					<span class="sui-icon-label__icon" role="img" aria-label={attrValue(name())}>
						{props.icon}
					</span>
				)}
			</Show>
			<span class="sui-icon-label__text">{props.children}</span>
		</>
	);
	return (
		<Show when={props.tooltip !== undefined} fallback={<span class={rootClass()}>{inner()}</span>}>
			<Tooltip
				triggerAs="span"
				class={rootClass()}
				content={props.tooltip as JSX.Element}
				{...(props.tooltipDelay !== undefined ? { openDelay: props.tooltipDelay } : {})}
			>
				{inner()}
			</Tooltip>
		</Show>
	);
};

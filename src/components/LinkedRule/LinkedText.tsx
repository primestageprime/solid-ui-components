// ============================================
// LinkedText — Primitive (Depth 1)
// Tags: shows:text, does:hover, data:pair, role:inline
// Owns LinkedText.css. Words that light their other half: on hover, on
// keyboard focus, and on a tap, which focuses them. Words with nothing to
// light are plain text, so the cue never promises a link that isn't there.
// ============================================
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { onCleanup } from "../../internal/solid-compat";
import type { Link } from "./link";
import "./LinkedText.css";

export const LinkedText = <K extends string>(props: {
	readonly link: Link<K>;
	readonly keys: readonly K[];
	readonly children: JSX.Element;
}): JSX.Element => {
	const lighter = props.link.lighter(() => props.keys);
	onCleanup(() => {
		lighter.unpoint();
		lighter.blur();
	});
	return (
		<Show when={props.keys.length > 0} fallback={props.children}>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: it shows a link between words and does nothing, so no role fits. */}
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: a click only focuses it, which the Tab key does too. */}
			<span
				class={["linked-text", { "linked-text--lit": props.link.isLit(props.keys) }]}
				tabindex="0"
				onPointerEnter={(e) => e.pointerType === "mouse" && lighter.point()}
				onPointerLeave={lighter.unpoint}
				onFocus={lighter.focus}
				onBlur={lighter.blur}
				onClick={(e) => e.currentTarget.focus()}
			>
				{props.children}
			</span>
		</Show>
	);
};

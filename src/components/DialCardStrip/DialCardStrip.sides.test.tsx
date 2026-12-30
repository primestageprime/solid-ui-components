import { attrValue } from "../../internal/solid-compat";
// ============================================
// DialCardStrip side count strips — while a card is open, a thin strip on
// each side counts the hidden cards there and closes the card when pressed
// (owner 2026-12-03).
// ============================================
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DialCardStrip, STRIP_STEP_MS } from "./DialCardStrip";

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const cardsOf = (names: readonly string[]) =>
	names.map((name) => ({ id: name.toLowerCase(), name }));

/** `inert` is set as the DOM property (jsdom does not reflect it). */
const isInert = (el: Element | null | undefined): boolean =>
	(el as (HTMLElement & { inert?: boolean }) | null)?.inert === true;

const mount = (
	names: readonly string[],
	sideLabel?: (count: number, side: "before" | "after") => string,
) => {
	const onZoom = vi.fn();
	const { container } = render(() => (
		<DialCardStrip
			cards={cardsOf(names)}
			scale={{ high: "$80k", low: "$40k" }}
			onZoom={onZoom}
			{...(sideLabel ? { sideLabel } : {})}
			card={(card, view) => (
				<button
					type="button"
					aria-expanded={attrValue(view.rolled)}
					onClick={view.toggle}
				>
					{card().name}
				</button>
			)}
		/>
	));
	const strip = (side: "before" | "after"): HTMLElement =>
		container.querySelector<HTMLElement>(`[data-strip-side="${side}"]`)!;
	const reveal = (side: "before" | "after"): Element | null =>
		strip(side).closest(".sui-slide-reveal");
	const shown = (side: "before" | "after"): boolean =>
		reveal(side)?.classList.contains("sui-slide-reveal--open") ?? false;
	/** Open a card and wait until it is fully open. */
	const openFully = (name: string): void => {
		fireEvent.click(screen.getByText(name));
		vi.advanceTimersByTime(STRIP_STEP_MS * 2);
	};
	return { container, onZoom, strip, reveal, shown, openFully };
};

describe("DialCardStrip side count strips", () => {
	it("shows no strip, and keeps both inert and hidden, while no card is open", () => {
		const { shown, reveal } = mount(["A", "B", "C"]);
		expect(shown("before")).toBe(false);
		expect(shown("after")).toBe(false);
		expect(isInert(reveal("before"))).toBe(true);
		expect(reveal("after")?.getAttribute("aria-hidden")).toBe("true");
	});

	it("counts the cards on each side of a middle card", () => {
		const { shown, strip, openFully } = mount(["A", "B", "C", "D"]);
		openFully("B");
		expect(shown("before")).toBe(true);
		expect(shown("after")).toBe(true);
		expect(strip("before").textContent).toBe("1");
		expect(strip("after").textContent).toBe("2");
		expect(strip("after").getAttribute("aria-label")).toBe(
			"2 cards after this group. Click to close the group.",
		);
	});

	it("shows no strip before the first card, and none after the last", () => {
		const first = mount(["A", "B", "C"]);
		first.openFully("A");
		expect(first.shown("before")).toBe(false);
		expect(first.shown("after")).toBe(true);
		expect(first.strip("after").textContent).toBe("2");
		cleanup();
		const last = mount(["A", "B", "C"]);
		last.openFully("C");
		expect(last.shown("before")).toBe(true);
		expect(last.shown("after")).toBe(false);
		expect(last.strip("before").getAttribute("aria-label")).toBe(
			"2 cards before this group. Click to close the group.",
		);
	});

	it("shows no strip for the only card", () => {
		const { shown, openFully } = mount(["A"]);
		openFully("A");
		expect(shown("before")).toBe(false);
		expect(shown("after")).toBe(false);
	});

	it("closes the open card when pressed, once it is fully open", () => {
		const { onZoom, strip, shown, openFully } = mount(["A", "B", "C"]);
		openFully("B");
		fireEvent.click(strip("after"));
		expect(onZoom).toHaveBeenLastCalledWith(null);
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(shown("after")).toBe(false);
		// It keeps its last count while it shrinks: no flash of 0.
		expect(strip("after").textContent).toBe("1");
	});

	it("ignores a press during a step", () => {
		const { onZoom, strip } = mount(["A", "B", "C"]);
		fireEvent.click(screen.getByText("B"));
		// The cards beside are sliding out; the group has not rolled out yet.
		fireEvent.click(strip("after"));
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(onZoom).toHaveBeenLastCalledWith("b");
		// Rolled out, but its columns are still sliding in.
		fireEvent.click(strip("before"));
		expect(onZoom).toHaveBeenLastCalledWith("b");
	});

	it("hands keyboard focus to the card's own toggle after the close", () => {
		const { strip, openFully } = mount(["A", "B", "C"]);
		openFully("B");
		strip("after").focus();
		fireEvent.click(strip("after"));
		vi.advanceTimersByTime(STRIP_STEP_MS * 2);
		expect(document.activeElement).toBe(screen.getByText("B"));
	});

	it("says its words through `sideLabel`", () => {
		const { strip, openFully } = mount(
			["A", "B", "C"],
			(n, side) => `${side}:${n}`,
		);
		openFully("B");
		expect(strip("before").getAttribute("aria-label")).toBe("before:1");
		expect(strip("after").getAttribute("aria-label")).toBe("after:1");
		expect(strip("after").hasAttribute("title")).toBe(false);
	});
});

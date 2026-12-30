import { attrValue } from "../../internal/solid-compat";
// ============================================
// DialCardStrip — one card open at a time, in two steps each way (the
// approved payroll prototype, owner 2026-12-02).
// ============================================
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stripDialTop } from "../MutationSliders/stripRows";
import { DialCardStrip, STRIP_STEP_MS } from "./DialCardStrip";

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

const CARDS = [
	{ id: "a", name: "Alpha" },
	{ id: "b", name: "Beta" },
];

const mount = () => {
	const onZoom = vi.fn();
	const { container } = render(() => (
		<DialCardStrip
			cards={CARDS}
			scale={{ high: "$80k", mid: "$60k", low: "$40k" }}
			height={264}
			onZoom={onZoom}
			card={(card, view) => (
				<button
					type="button"
					data-rolled={attrValue(view.rolled ? "" : undefined)}
					onClick={view.toggle}
				>
					{card().name}
				</button>
			)}
		/>
	));
	/** Whether the card's slide is open (SlideReveal's own class). */
	const shown = (name: string): boolean =>
		screen
			.getByText(name)
			.closest(".sui-slide-reveal")
			?.classList.contains("sui-slide-reveal--open") ?? false;
	const rolled = (name: string): boolean =>
		screen.getByText(name).hasAttribute("data-rolled");
	return { container, onZoom, shown, rolled };
};

describe("DialCardStrip", () => {
	it("draws the scale's three figures and every card", () => {
		const { container, shown } = mount();
		expect(container.textContent).toContain("$80k$60k$40k");
		expect(shown("Alpha") && shown("Beta")).toBe(true);
	});

	it("opens in two steps: the others slide out, then the card rolls out and zooms", () => {
		const { onZoom, shown, rolled } = mount();
		fireEvent.click(screen.getByText("Alpha"));
		expect(shown("Beta")).toBe(false);
		expect(rolled("Alpha")).toBe(false);
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(rolled("Alpha")).toBe(true);
		expect(onZoom).toHaveBeenLastCalledWith("a");
	});

	it("closes in the reverse order, and ignores a press mid-step", () => {
		const { onZoom, shown, rolled } = mount();
		fireEvent.click(screen.getByText("Alpha"));
		vi.advanceTimersByTime(STRIP_STEP_MS * 2);
		fireEvent.click(screen.getByText("Alpha"));
		expect(rolled("Alpha")).toBe(false);
		expect(onZoom).toHaveBeenLastCalledWith(null);
		expect(shown("Beta")).toBe(false);
		fireEvent.click(screen.getByText("Alpha"));
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(shown("Beta")).toBe(true);
		expect(rolled("Alpha")).toBe(false);
	});
});

describe("DialCardStrip spacing", () => {
	it("leaves no gap for a hidden card: each card's 12px slides shut with it", () => {
		const { container } = mount();
		const row = container.querySelector(".row") as HTMLElement;
		expect(row.className).not.toContain("gap");
		const reveal = screen.getByText("Beta").closest(".sui-slide-reveal");
		const slot = screen.getByText("Beta").parentElement as HTMLElement;
		expect(slot.style.getPropertyValue("padding-left")).toBe("12px");
		// The slot is INSIDE the card's reveal, so it collapses with the card.
		expect(reveal?.contains(slot)).toBe(true);
	});
});

describe("DialCardStrip shared name rows", () => {
	const lines = (cards: readonly { id: string; name: string }[]) => {
		const seen: number[] = [];
		const { container } = render(() => (
			<DialCardStrip
				cards={cards}
				namesOf={(c) => [c.name]}
				scale={{ high: "$80k", low: "$40k" }}
				card={(card, view) => {
					seen.push(view.nameLines);
					return <span>{card().name}</span>;
				}}
			/>
		));
		const top = screen.getAllByText("$80k")[0]?.parentElement?.style.top;
		cleanup();
		return { seen, top, container };
	};

	it("gives EVERY card two lines when any name wraps, and moves the axis with them", () => {
		const { seen, top } = lines([
			{ id: "a", name: "Alpha" },
			{ id: "b", name: "Field Technicians" },
		]);
		expect(seen).toEqual([2, 2]);
		expect(top).toBe(`${stripDialTop(2)}px`);
	});

	it("gives every card one line when no name wraps", () => {
		const { seen, top } = lines(CARDS);
		expect(seen).toEqual([1, 1]);
		expect(top).toBe(`${stripDialTop(1)}px`);
	});
});

describe("DialCardStrip name measure without layout", () => {
	it("answers no fit in jsdom, so the length rule decides", async () => {
		const { nameFitIn } = await import("./nameFit");
		expect(nameFitIn(document.body)).toBeNull();
	});
});

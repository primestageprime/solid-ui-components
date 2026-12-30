// ============================================
// DialCardStrip — one cancellable step timer, and a roll-out step that
// lasts until the open card's last column is in (the group open animation,
// owner 2026-12-03).
// ============================================
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { For } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SLIDE_REVEAL_MS, SlideReveal } from "../SlideReveal";
import { DialCardStrip, STRIP_STEP_MS } from "./DialCardStrip";

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	cleanup();
	vi.useRealTimers();
});

type Card = { id: string; name: string; roles: readonly string[] };

const mount = (initial: readonly Card[]) => {
	const [cards, setCards] = createSignal(initial);
	const onZoom = vi.fn();
	render(() => (
		<DialCardStrip
			cards={cards()}
			scale={{ high: "$80k", low: "$40k" }}
			onZoom={onZoom}
			card={(card, view) => (
				<div>
					<button type="button" onClick={view.toggle}>
						{card().name}
					</button>
					<For keyed={false} each={card().roles}>
						{(role, i) => (
							<SlideReveal when={view.rolled} order={i}>
								<span>{role()}</span>
							</SlideReveal>
						)}
					</For>
				</div>
			)}
		/>
	));
	const press = (name: string): void => {
		fireEvent.click(screen.getByText(name));
	};
	return { onZoom, press, setCards };
};

const FOUR_ROLES: Card = {
	id: "g",
	name: "Group",
	roles: ["r1", "r2", "r3", "r4"],
};

describe("DialCardStrip roll-out step", () => {
	it("stays busy until the last column has slid in: 180 + 60 + its wait", () => {
		const { onZoom, press } = mount([FOUR_ROLES]);
		press("Group");
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(onZoom).toHaveBeenLastCalledWith("g");
		// Four columns, 80ms apart: the last waits 240ms.
		const rollOut = SLIDE_REVEAL_MS + 60 + 3 * 80;
		vi.advanceTimersByTime(rollOut - 1);
		press("Group");
		expect(onZoom).toHaveBeenLastCalledWith("g");
		vi.advanceTimersByTime(1);
		press("Group");
		expect(onZoom).toHaveBeenLastCalledWith(null);
	});

	it("never lasts less than one step", () => {
		const { onZoom, press } = mount([{ id: "g", name: "Group", roles: [] }]);
		press("Group");
		vi.advanceTimersByTime(STRIP_STEP_MS * 2);
		press("Group");
		expect(onZoom).toHaveBeenLastCalledWith(null);
	});
});

describe("DialCardStrip one timer", () => {
	it("drops a late step when a newer act takes over", () => {
		const other: Card = { id: "o", name: "Other", roles: [] };
		const { onZoom, press, setCards } = mount([FOUR_ROLES, other]);
		press("Group");
		// The group leaves the strip before its roll-out step: the strip
		// closes at once, and the pending step must not roll it out later.
		setCards([other]);
		vi.advanceTimersByTime(STRIP_STEP_MS * 4);
		expect(onZoom).not.toHaveBeenCalledWith("g");
		// And nothing is left busy: the next press opens at once.
		press("Other");
		vi.advanceTimersByTime(STRIP_STEP_MS);
		expect(onZoom).toHaveBeenLastCalledWith("o");
	});
});

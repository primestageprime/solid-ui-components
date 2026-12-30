// ============================================
// MutationDial — the parts the approved payroll prototype adds (owner,
// 2026-12-02): the details footer, the separate big figure, the slot beside
// the count, the whole-column toggle and the fill.
// ============================================
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { DialScale } from "./DialScale";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";

let sizer: FakeSizer;
beforeAll(() => {
	sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const k = (v: number): string => `$${Math.round(v / 1000)}k`;

const base: MutationDialProps = {
	entity: {
		id: "tech",
		label: "Field tech",
		old: 70_000,
		value: 74_000,
		range: [60_000, 80_000],
	},
	domain: [40_000, 160_000],
	height: 264,
	format: k,
	labels: DEFAULT_LABELS,
	readout: "line",
	dragStep: 1000,
	keyStep: 1000,
	selected: false,
	onMeasure: () => {},
	onMove: () => {},
	onCommit: () => {},
};

describe("MutationDial onDetails", () => {
	it("makes the footer Reset | Details, and Details reports the press", () => {
		const onDetails = vi.fn();
		render(() => (
			<MutationDial
				{...base}
				onReset={() => {}}
				onRemove={() => {}}
				onDetails={onDetails}
			/>
		));
		expect(
			screen.getByRole("button", { name: "Reset Field tech" }),
		).toBeTruthy();
		expect(
			screen.queryByRole("button", { name: /Remove Field tech/ }),
		).toBeNull();
		fireEvent.click(
			screen.getByRole("button", { name: "Details for Field tech" }),
		);
		expect(onDetails).toHaveBeenCalledOnce();
	});

	it("leaves the footer as it was without it", () => {
		render(() => (
			<MutationDial {...base} onReset={() => {}} onRemove={() => {}} />
		));
		expect(
			screen.queryByRole("button", { name: "Details for Field tech" }),
		).toBeNull();
		expect(
			screen.getByRole("button", { name: /Remove Field tech/ }),
		).toBeTruthy();
	});
});

describe("MutationDial footerAction", () => {
	const action = () => (
		<button type="button" aria-label="Change one person's role">↗</button>
	);
	it("draws the consumer's control after Details", () => {
		render(() => (
			<MutationDial
				{...base}
				onReset={() => {}}
				onDetails={() => {}}
				footerAction={action()}
			/>
		));
		const names = screen
			.getAllByRole("button")
			.map((b) => b.getAttribute("aria-label"));
		const details = names.indexOf("Details for Field tech");
		expect(details).toBeGreaterThanOrEqual(0);
		expect(names[details + 1]).toBe("Change one person's role");
	});

	it("draws nothing without Details, or on a removed entity", () => {
		render(() => (
			<MutationDial
				{...base}
				onReset={() => {}}
				onRemove={() => {}}
				footerAction={action()}
			/>
		));
		expect(
			screen.queryByRole("button", { name: "Change one person's role" }),
		).toBeNull();
	});
});

describe("MutationDial amount", () => {
  it("shows the amount as the big figure and keeps the hover per unit", () => {
    const { container } = render(() => (
      <MutationDial {...base} amount="$148k" />
    ));
    expect(container.textContent).toContain("$148k");
    expect(
      container.querySelector("[role=slider]")?.getAttribute("aria-valuetext"),
    ).toBe("$74k");
  });

  it("edits the amount and hands the typed total up unchanged", () => {
    const onType = vi.fn();
    const { container } = render(() => (
      <MutationDial {...base} amount="$148k" onType={onType} />
    ));
    const field = container.querySelector<HTMLInputElement>(
      'input[aria-label="Field tech amount"]',
    );
    if (field === null) throw new Error("no amount field");
    expect(field.value).toBe("$148k");
    fireEvent.focus(field);
    fireEvent.input(field, { target: { value: "160000" } });
    fireEvent.blur(field);
    expect(onType).toHaveBeenCalledWith("160000");
  });
});

describe("MutationDial countAction", () => {
  it("hides the slot beside the count until the column is hovered", () => {
    const { container } = render(() => (
      <MutationDial
        {...base}
        subheader={null}
        countAction={<button type="button">Split</button>}
      />
    ));
    const slot = screen.getByText("Split").parentElement;
    expect(slot?.style.visibility).toBe("hidden");
    const column = container.firstElementChild;
    if (column === null) throw new Error("no column");
    fireEvent.mouseEnter(column);
    expect(screen.getByText("Split").parentElement?.style.visibility).toBe("");
  });
});

describe("MutationDial reveal state", () => {
  const slotHidden = () =>
    screen.getByText("Split").parentElement?.style.visibility === "hidden";
  const renderDial = () =>
    render(() => (
      <MutationDial
        {...base}
        subheader={null}
        countAction={<button type="button">Split</button>}
      />
    ));
  const tick = () => new Promise<void>((r) => queueMicrotask(r));

  it("hides again when focus leaves the column", () => {
    const { container } = renderDial();
    const column = container.firstElementChild as HTMLElement;
    // Reveal by hover first, so the slot is already shown when focus arrives.
    fireEvent.mouseEnter(column);
    const split = screen.getByText("Split");
    split.focus();
    fireEvent.mouseLeave(column);
    expect(slotHidden()).toBe(false);
    split.blur();
    expect(slotHidden()).toBe(true);
  });

  it("hides when the focused element unmounts and the reader acts elsewhere", async () => {
    renderDial();
    const split = screen.getByText("Split");
    split.focus();
    expect(slotHidden()).toBe(false);
    const host = split.parentElement?.parentElement as HTMLElement;
    split.remove();
    document.dispatchEvent(new Event("pointerdown"));
    await tick();
    expect(host.querySelector('[style*="visibility: hidden"]')).not.toBeNull();
  });

  it("hides when the pointer left without a mouseleave", async () => {
    const { container } = renderDial();
    const column = container.firstElementChild as HTMLElement;
    fireEvent.mouseEnter(column);
    expect(slotHidden()).toBe(false);
    // jsdom has no hover: the column does not match :hover, as after a
    // pointer that left while the slot unmounted under it.
    document.dispatchEvent(new Event("pointermove"));
    await tick();
    expect(slotHidden()).toBe(true);
  });
});

describe("MutationDial count row pointer", () => {
  it.each([false, true])("the count row takes the pointer (fill=%s)", (fill) => {
    render(() => (
      <MutationDial
        {...base}
        fill={fill}
        subheader={<span>Count</span>}
        countAction={<button type="button">Split</button>}
      />
    ));
    const row = screen.getByText("Count").closest("[data-takes-pointer]");
    expect(row).not.toBeNull();
    expect(row?.contains(screen.getByText("Split"))).toBe(true);
  });
});

describe("MutationDial fill", () => {
  it("stands in a column that fills its card", () => {
    const { container } = render(() => <MutationDial {...base} fill />);
    const column = container.firstElementChild as HTMLElement | null;
    expect(column?.style.height).toBe("100%");
  });

  it("draws the dial at its own measured height once it has one", async () => {
    const { container } = render(() => <MutationDial {...base} fill />);
    const svg = () => container.querySelector(".sui-marked-slider__marks");
    expect(svg()?.getAttribute("viewBox")).toBe("0 0 88 264");
    const slider = container.querySelector(".sui-marked-slider");
    if (slider === null) throw new Error("no slider");
    await sizer.resize(slider, { width: 88, height: 400 });
    expect(svg()?.getAttribute("viewBox")).toBe("0 0 88 400");
  });

  it("keeps the content-height column without it", () => {
    const { container } = render(() => <MutationDial {...base} />);
    const column = container.firstElementChild as HTMLElement | null;
    expect(column?.style.height).toBe("");
  });
});

describe("MutationDial onToggle", () => {
  it("makes the whole column a roll-out button that passes presses through", () => {
    const onToggle = vi.fn();
    const { container } = render(() => (
      <MutationDial {...base} readOnly onToggle={onToggle} expanded={false} />
    ));
    const column = container.firstElementChild as HTMLElement | null;
    expect(column?.hasAttribute("data-pass-through")).toBe(true);
    const toggle = screen.getByRole("button", { name: "Roll out Field tech" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("says Roll up and turns the chevron when expanded", () => {
    render(() => (
      <MutationDial {...base} readOnly onToggle={() => {}} expanded />
    ));
    const toggle = screen.getByRole("button", { name: "Roll up Field tech" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("is a plain column without it", () => {
    const { container } = render(() => <MutationDial {...base} />);
    const column = container.firstElementChild as HTMLElement | null;
    expect(column?.hasAttribute("data-pass-through")).toBe(false);
  });
});

describe("DialScale mid", () => {
  it("prints high, mid and low in that order", () => {
    const { container } = render(() => (
      <DialScale high="$80k" mid="$60k" low="$40k" height={264} />
    ));
    expect(container.textContent).toBe("$80k$60k$40k");
  });

  it("prints only the ends without it", () => {
    const { container } = render(() => (
      <DialScale high="$80k" low="$40k" height={264} />
    ));
    expect(container.textContent).toBe("$80k$40k");
  });
});

describe("MutationDial nameWrap", () => {
  it("puts the whole name in a two-line label with a tooltip trigger", () => {
    const { container } = render(() => (
      <MutationDial
        {...base}
        entity={{ ...base.entity, label: "Senior field technician, north" }}
        nameWrap
      />
    ));
    const name = container.querySelector<HTMLElement>("[data-dial-name]");
    expect(name?.textContent).toBe("Senior field technician, north");
    expect(name?.style.getPropertyValue("-webkit-line-clamp")).toBe("2");
    expect(name?.style.getPropertyValue("text-transform")).toBe("none");
    expect(name?.style.getPropertyValue("overflow-wrap")).toBe("break-word");
    expect(name?.closest(".sui-tooltip__trigger")).toBeTruthy();
  });
});

describe("MutationDial read-only dial in a toggle column", () => {
  it("leaves the read-only track and thumb to the column's cover", () => {
    const { container } = render(() => (
      <MutationDial {...base} readOnly onToggle={() => {}} />
    ));
    const track = container.querySelector(".sui-marked-slider__track");
    expect(track?.hasAttribute("data-takes-pointer")).toBe(false);
    expect(
      container.querySelector("[role=slider]")?.getAttribute("aria-readonly"),
    ).toBe("true");
  });

  it("keeps an editable track taking the pointer", () => {
    const { container } = render(() => <MutationDial {...base} />);
    const track = container.querySelector(".sui-marked-slider__track");
    expect(track?.hasAttribute("data-takes-pointer")).toBe(true);
  });
});

describe("MutationDial amount line", () => {
  it("holds the figure and the field on one 30px line", () => {
    const slot = (root: Element | null) =>
      [...(root?.querySelectorAll<HTMLElement>("*") ?? [])].find(
        (el) => el.style.getPropertyValue("height") === "30px" && el.style.getPropertyValue("min-height") === "30px",
      );
    const shown = render(() => <MutationDial {...base} readOnly />);
    expect(slot(shown.container)?.textContent).toBe("$74k");
    const typed = render(() => <MutationDial {...base} onType={() => {}} />);
    expect(slot(typed.container)?.querySelector("input")).toBeTruthy();
  });
});

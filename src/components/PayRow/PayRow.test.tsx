import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { cleanup, render, fireEvent, screen } from "@solidjs/testing-library";
import { type PayRowDataProps, PayRowHeadings, RolePayRow, GroupPayRow, PayRowIndent, PayRowList, StackedRolePayRow, StackedGroupPayRow } from "./index";

const k = (v: number) => `$${Math.round(v / 1000)}k`;

describe("RolePayRow", () => {
  it("draws the name, a pay slider, the amount and the heads stepper", () => {
    const onHeads = vi.fn();
    const { getByLabelText, container } = render(() => (
      <RolePayRow name="Field tech" value={71_000} range={[60_000, 80_000]} format={k} amount="$71k" heads={2} onHeads={onHeads} onType={() => {}} />
    ));
    expect(container.textContent).toContain("Field tech");
    expect(container.querySelector(".sui-pay-slider")).not.toBeNull();
    fireEvent.click(getByLabelText("One more head in Field tech"));
    expect(onHeads).toHaveBeenCalledWith(3);
  });

  it("takes the changed fill and shows the delta when changed", () => {
    const { container } = render(() => (
      <RolePayRow name="Ana" value={63_000} saved={59_000} range={[55_000, 70_000]} format={k} amount="$63k" delta="+4k" heads={1} changed />
    ));
    expect(container.querySelector("[data-changed]")).not.toBeNull();
    expect(container.textContent).toContain("+4k");
  });
});


describe("RolePayRow frame", () => {
  // A drag holds pointer capture on the slider's handle. Swapping the row's
  // frame when it turns changed re-parented the handle, the browser dropped
  // the capture, and the drag stuck on its first move (owner, 2026-12-18).
  it("keeps the same slider element when the row turns changed, struck and back", () => {
    const [changed, setChanged] = createSignal(false);
    const [struck, setStruck] = createSignal(false);
    const { container } = render(() => (
      <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} changed={changed()} struck={struck()} />
    ));
    const slider = container.querySelector(".sui-pay-slider");
    setChanged(true);
    expect(container.querySelector("[data-changed]")).not.toBeNull();
    setStruck(true);
    expect(container.querySelector("[data-struck]")).not.toBeNull();
    setStruck(false);
    setChanged(false);
    expect(container.querySelector("[data-changed]")).toBeNull();
    expect(container.querySelector(".sui-pay-slider")).toBe(slider);
    expect(slider?.isConnected).toBe(true);
  });
});

describe("GroupPayRow", () => {
  it("toggles open from its name and draws a read-only bar", () => {
    const onToggle = vi.fn();
    const { getByLabelText, container } = render(() => (
      <GroupPayRow name="Office" value={65_000} range={[55_000, 75_000]} format={k} amount="$65k" heads={1} onToggle={onToggle} />
    ));
    fireEvent.click(getByLabelText("Open Office"));
    expect(onToggle).toHaveBeenCalled();
    expect(container.querySelector(".sui-pay-slider--bar")).not.toBeNull();
  });
});

describe("PayRow heads column", () => {
  it("fits its text on a row with no stepper, so the bar gets the room", () => {
    const { container } = render(() => (
      <>
        <GroupPayRow name="Crew" value={65_000} range={[55_000, 75_000]} format={k} amount="$65k" heads={15} />
        <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} onHeads={() => {}} />
      </>
    ));
    const [group, role] = [...container.querySelectorAll<HTMLElement>("[data-heads]")];
    expect(group?.style.width).toBe("");
    expect(group?.textContent).toBe("15");
    expect(role?.style.width).toBe("64px");
  });
});

describe("GroupPayRow name", () => {
  // "Field cr…" (prototype gap list, 2026-12-18): a group's name takes its own
  // width rather than the role rows' 120px column.
  it("sets the group name in its own content-width column, not the role column", () => {
    const { container } = render(() => (
      <GroupPayRow name="Field Technicians" value={66_000} range={[55_000, 80_000]} format={k} amount="$542k" heads={8} />
    ));
    const column = container.querySelector<HTMLElement>("[data-group-name]");
    expect(column).not.toBeNull();
    expect(column!.style.width).toBe("");
    expect(column!.textContent).toContain("Field Technicians");
  });
});

describe("RolePayRow badge", () => {
  it("draws the status badge after the name", () => {
    const { container } = render(() => (
      <RolePayRow name="Apprentice" badge="New" value={40_000} range={[35_000, 45_000]} format={k} amount="$40k" heads={1} />
    ));
    const text = container.textContent ?? "";
    expect(text.indexOf("New")).toBeGreaterThan(text.indexOf("Apprentice"));
  });

  const slotOf = (badge: string) => {
    const { container } = render(() => (
      <StackedRolePayRow name="CEO" badge={badge} value={40_000} range={[35_000, 45_000]} format={k} amount="$40k" heads={1} />
    ));
    return container.querySelector<HTMLElement>("[data-name-badge]")!;
  };

  it("cuts a long badge before the name, but not to nothing, and says all of it on hover", () => {
    const slot = slotOf("Maximiliana Featherstonehaugh");
    expect(Number(slot.style.flexShrink)).toBeGreaterThan(1_000);
    expect(parseFloat(slot.style.minWidth)).toBeGreaterThan(0);
    expect(slot.firstElementChild?.getAttribute("title")).toBe("Maximiliana Featherstonehaugh");
  });

  it("keeps a short badge whole", () => {
    expect(["New", "Selected"].map((b) => slotOf(b).style.flexShrink)).toEqual(["0", "0"]);
  });
});

describe("StackedRolePayRow", () => {
  it("sets the slider on its own line under the name, amount and heads", () => {
    const { container } = render(() => (
      <StackedRolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} onHeads={() => {}} onType={() => {}} />
    ));
    const frame = container.querySelector("[data-layout='stacked']");
    expect(frame).not.toBeNull();
    const slider = container.querySelector(".sui-pay-slider");
    // The slider's column is a direct child of the frame, after the top line.
    expect(slider?.closest("[data-layout='stacked'] > *")).toBe(frame?.lastElementChild);
    expect(frame?.firstElementChild?.textContent).toContain("Ana");
  });
});

describe("the figures of a two-line row", () => {
  const each = { amount: "$50k", word: "each", delta: "+2k" };
  const row = (more: Partial<PayRowDataProps> = { each }) => render(() => (
    <StackedRolePayRow name="Crew" value={50_000} range={null} format={k} amount="$1.2M" delta="+48k" heads={24} {...more} />
  )).container;
  const text = (c: HTMLElement, part: string) => c.querySelector(`[data-row-${part}]`)?.textContent;

  it("are what the heads cost together and the pay of each, each with its change after it", () => {
    const c = row();
    expect(text(c, "amount")).toBe("$1.2M(+48k)");
    expect(text(c, "each")).toBe("$50k each(+2k)");
  });

  it("come after the heads", () => {
    const c = row({ each, onHeads: () => {} });
    const heads = c.querySelector("[data-heads]")!;
    expect(heads.compareDocumentPosition(c.querySelector("[data-row-amount]")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("take a typed pay in the pay of each, never in the total", () => {
    const onType = vi.fn();
    const c = row({ each, onType });
    expect(c.querySelector("[data-row-amount] input")).toBeNull();
    const input = c.querySelector<HTMLInputElement>("[data-row-each] input")!;
    fireEvent.focus(input);
    fireEvent.input(input, { target: { value: "55" } });
    fireEvent.blur(input);
    expect(onType).toHaveBeenCalledWith("55");
  });

  it("take a typed total beside it, which goes to onTypeTotal alone", () => {
    const [onType, onTypeTotal] = [vi.fn(), vi.fn()];
    const c = row({ each, onType, onTypeTotal });
    const input = c.querySelector<HTMLInputElement>("[data-row-amount] input")!;
    expect(input.getAttribute("aria-label")).toBe("Total pay of Crew");
    fireEvent.focus(input);
    fireEvent.input(input, { target: { value: "1.5m" } });
    fireEvent.blur(input);
    expect(onTypeTotal).toHaveBeenCalledWith("1.5m");
    expect(onType).not.toHaveBeenCalled();
  });

  it("send nothing when a field is passed through: what it shows is rounded", () => {
    const [onType, onTypeTotal] = [vi.fn(), vi.fn()];
    const c = row({ each, onType, onTypeTotal });
    c.querySelectorAll("input[type=text]").forEach((input) => {
      fireEvent.focus(input);
      fireEvent.blur(input);
    });
    expect(onType).not.toHaveBeenCalled();
    expect(onTypeTotal).not.toHaveBeenCalled();
  });

  it("are one figure, typed itself, on a row with no pay of each", () => {
    const c = row({ onType: () => {} });
    expect(c.querySelector("[data-row-each]")).toBeNull();
    expect(c.querySelector("[data-row-amount] input")).not.toBeNull();
  });

  it("say (–) where a figure did not change, and nothing where there is nothing to compare it with", () => {
    const c = row({ delta: null, each: { ...each, delta: null } });
    expect([...c.querySelectorAll("[data-row-delta]")].map((n) => n.textContent)).toEqual(["(–)", "(–)"]);
    expect([...c.querySelectorAll<HTMLElement>("[data-row-delta]")].every((n) => n.style.opacity !== "")).toBe(true);
    expect(row().querySelector<HTMLElement>("[data-row-delta]")?.style.opacity).toBe("");
    expect(row({ delta: "", each: { amount: "$50k", word: "each" } }).querySelector("[data-row-delta]")).toBeNull();
  });

  it("take no typing on a removed row", () => {
    expect(row({ each, onType: () => {}, struck: true }).querySelector("[data-row-each] input")).toBeNull();
  });
});

describe("PayRowHeadings", () => {
  it("says what the list comes to and names the two columns, with the list's buttons and menu after them", () => {
    const { container } = render(() => (
      <PayRowHeadings heads="People" amount="Cost" actions={<button type="button">Add</button>} menu={<button type="button">More</button>}>$2.8M a year</PayRowHeadings>
    ));
    expect(container.textContent).toBe("$2.8M a yearPeopleCostAddMore");
  });
});

describe("more about a figure of a two-line row", () => {
  const row = () => render(() => (
    <StackedRolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={2} onHeads={() => {}} onType={() => {}}
      aboutAmount={() => "Worked out"} aboutHeads={() => "Assumed"} />
  ));
  /** What opens from a figure once the pointer has rested on it. */
  const opened = async (figure: Element | null): Promise<string> => {
    fireEvent.pointerEnter(figure!);
    await vi.waitFor(() => expect(document.querySelector(".sui-tooltip__content")).not.toBeNull());
    return document.querySelector(".sui-tooltip__content")!.textContent ?? "";
  };

  it("opens from the count and from the amount, each with its own", async () => {
    expect(await opened(row().container.querySelector("[data-heads-count] > .sui-tooltip__trigger"))).toContain("Assumed");
    cleanup();
    expect(await opened(row().container.querySelector("[data-row-amount] .sui-tooltip__trigger"))).toContain("Worked out");
  });

  it("opens nothing from the slider or the name, and the amount is still typed in place", () => {
    const { container, getByLabelText } = row();
    expect(container.querySelector(".sui-pay-slider")?.closest("[class*=tooltip]")).toBeNull();
    expect(getByLabelText("Pay of Ana", { selector: "input" })).toBeTruthy();
  });
});

describe("StackedGroupPayRow columns", () => {
  it("sets the group's count in the role rows' stepper column", () => {
    const { container } = render(() => (
      <StackedGroupPayRow name="Field Technicians" value={66_000} range={[55_000, 80_000]} format={k} amount="$542k" heads={8} />
    ));
    const heads = container.querySelector("[data-heads][data-aligned]");
    expect(heads?.textContent).toContain("8");
    // The ghosts hold the steppers' room and are out of reach.
    expect(heads?.querySelectorAll("button[tabindex='-1']").length).toBe(2);
  });
});

describe("stacked rows' ⋯ menu", () => {
  const menu = [{ id: "remove", label: "Remove" }] as const;
  it("stands last on the top line, out of the name column", () => {
    const { container, getByLabelText } = render(() => (
      <StackedRolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} onHeads={() => {}} menu={menu} />
    ));
    const top = container.querySelector("[data-layout='stacked']")?.firstElementChild;
    const column = top?.lastElementChild;
    expect(column?.hasAttribute("data-menu-column")).toBe(true);
    expect(column?.contains(getByLabelText("More for Ana"))).toBe(true);
  });
  it("keeps the empty column on a row with no menu, so menus line up", () => {
    const { container } = render(() => (
      <StackedGroupPayRow name="Office" value={66_000} range={[55_000, 80_000]} format={k} amount="$65k" heads={1} />
    ));
    const column = container.querySelector("[data-menu-column]");
    expect(column).not.toBeNull();
    expect(column?.childElementCount).toBe(0);
  });
  it("draws a stacked group's bar as long as a role's, not as the range's span", () => {
    const { container } = render(() => (
      <StackedGroupPayRow name="Office" value={66_000} range={[55_000, 80_000]} format={k} amount="$65k" heads={1} />
    ));
    expect(container.querySelector(".sui-pay-slider--span")).toBeNull();
    expect(container.querySelector(".sui-pay-slider--bar .sui-pay-slider__track")).not.toBeNull();
  });
});

describe("one-line rows' ⋯ menu", () => {
  it("stays in the name column", () => {
    const { container, getByLabelText } = render(() => (
      <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} menu={[{ id: "remove", label: "Remove" }]} />
    ));
    expect(container.querySelector("[data-menu-column]")).toBeNull();
    expect(getByLabelText("More for Ana")).not.toBeNull();
  });
});

describe("stacked rows' head count", () => {
  const base = { value: 63_000, range: [55_000, 70_000] as const, format: k, amount: "$63k" };
  const count = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-heads-count]")!;

  it("draws the count as the amount's 14px bold figure", () => {
    const { container } = render(() => <StackedRolePayRow name="Ana" {...base} heads={2} onHeads={() => {}} />);
    const figure = count(container).firstElementChild as HTMLElement;
    expect(figure.style.fontSize).toBe("14px");
    expect(figure.style.fontWeight).toBe("700");
  });

  it("underlines a count that differs from the saved one, and no other", () => {
    const [heads, setHeads] = createSignal(2);
    const { container } = render(() => <StackedRolePayRow name="Ana" {...base} heads={heads()} savedHeads={2} onHeads={() => {}} />);
    expect(count(container).hasAttribute("data-heads-changed")).toBe(false);
    setHeads(3);
    expect(count(container).hasAttribute("data-heads-changed")).toBe(true);
    expect((count(container).firstElementChild as HTMLElement).style.textDecoration).toContain("underline");
  });

  it("underlines nothing when no saved count is stated", () => {
    const { container } = render(() => <StackedGroupPayRow name="Office" {...base} heads={4} />);
    expect(count(container).hasAttribute("data-heads-changed")).toBe(false);
  });

  it("gives a group's count the same column and slot as a role's", () => {
    const { container } = render(() => (
      <>
        <StackedGroupPayRow name="Office" {...base} heads={12} />
        <StackedRolePayRow name="Ana" {...base} heads={1} onHeads={() => {}} />
      </>
    ));
    const widths = [...container.querySelectorAll<HTMLElement>("[data-heads]")].map((el) => [
      el.style.width,
      el.children.length,
      (el.children[1] as HTMLElement).style.width,
    ]);
    expect(widths[0]).toEqual(["76px", 3, "20px"]);
    expect(widths[1]).toEqual(widths[0]);
  });
});

describe("a removed role on two lines", () => {
  const base = { value: 63_000, range: [55_000, 70_000] as const, format: k, amount: "$63k" };

  it("removes the role with − at 1, and brings it back with +", () => {
    const onHeads = vi.fn();
    const [heads, setHeads] = createSignal(1);
    const { getByLabelText, container } = render(() => (
      <StackedRolePayRow name="Ana" {...base} heads={heads()} savedHeads={1} struck={heads() === 0} onHeads={(n) => { onHeads(n); setHeads(n); }} />
    ));
    const plus = getByLabelText("One more head in Ana");
    fireEvent.click(getByLabelText("One less head in Ana"));
    expect(onHeads).toHaveBeenLastCalledWith(0);
    expect(container.querySelector("[data-heads-count]")?.textContent).toBe("0");
    expect((getByLabelText("One less head in Ana") as HTMLButtonElement).disabled).toBe(true);
    // The same button, so the stepper cannot move when the row is struck.
    expect(getByLabelText("Bring Ana back with one head")).toBe(plus);
    fireEvent.click(plus);
    expect(onHeads).toHaveBeenLastCalledWith(1);
    expect(container.querySelector("[data-struck]")).toBeNull();
  });

  it("shows 0 and steps to 1 when the caller keeps the old count on a struck row", () => {
    const onHeads = vi.fn();
    const { getByLabelText, container } = render(() => <StackedRolePayRow name="Ana" {...base} heads={3} struck onHeads={onHeads} />);
    expect(container.querySelector("[data-heads-count]")?.textContent).toBe("0");
    fireEvent.click(getByLabelText("Bring Ana back with one head"));
    expect(onHeads).toHaveBeenCalledWith(1);
  });

  it("keeps + at full strength while the other parts fade, and strikes the name", () => {
    const { getByLabelText, getByText, container } = render(() => <StackedRolePayRow name="Ana" {...base} heads={0} struck onHeads={() => {}} />);
    const faded = (el: Element | null): boolean =>
      el !== null && el !== container && ((el as HTMLElement).style.opacity !== "" || faded(el.parentElement));
    expect(faded(getByLabelText("Bring Ana back with one head"))).toBe(false);
    expect(faded(getByText("Ana"))).toBe(true);
    expect(faded(container.querySelector(".sui-pay-slider"))).toBe(true);
    expect(getByText("Ana").style.textDecoration).toBe("line-through");
  });
});

describe("a two-line group's open button", () => {
  const base = { value: 65_000, range: [55_000, 75_000] as const, format: k, amount: "$65k", heads: 3 };

  it("toggles once from the button, the name, the bar and the empty part of the row", () => {
    const onToggle = vi.fn();
    const { getByLabelText, getByText, container } = render(() => <StackedGroupPayRow name="Office" {...base} onToggle={onToggle} />);
    const button = getByLabelText("Open Office");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const parts = [button, getByText("Office"), container.querySelector(".sui-pay-slider")!, container.querySelector("[data-pay-row]")!];
    parts.forEach((el, i) => {
      fireEvent.click(el);
      expect(onToggle).toHaveBeenCalledTimes(i + 1);
    });
  });

  it("renames from the name, and does not toggle, when the group renames", () => {
    const onToggle = vi.fn();
    const onRename = vi.fn();
    const { getByLabelText } = render(() => <StackedGroupPayRow name="Office" {...base} expanded onToggle={onToggle} onRename={onRename} />);
    fireEvent.click(getByLabelText("Rename Office"));
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(onToggle).not.toHaveBeenCalled();
    expect(getByLabelText("Close Office").getAttribute("aria-expanded")).toBe("true");
  });

  it("does not toggle from its menu, or from an item in the menu's panel", () => {
    const onToggle = vi.fn();
    const onMenu = vi.fn();
    const { getByLabelText } = render(() => (
      <StackedGroupPayRow name="Office" {...base} onToggle={onToggle} menu={[{ id: "remove", label: "Remove" }]} onMenu={onMenu} />
    ));
    fireEvent.click(getByLabelText("More for Office"));
    fireEvent.click(screen.getByRole("menuitem"));
    expect(onMenu).toHaveBeenCalledWith("remove");
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("draws the caller's editor in the name's place", () => {
    const { getByTestId, queryByText } = render(() => (
      <StackedGroupPayRow name="Office" {...base} onToggle={() => {}} nameEditor={<input data-testid="edit" />} />
    ));
    expect(getByTestId("edit")).not.toBeNull();
    expect(queryByText("Office")).toBeNull();
  });
});

describe("a two-line row's widths", () => {
  const base = { value: 63_000, range: [55_000, 70_000] as const, format: k, amount: "$63k", heads: 1 };
  const nameColumn = (c: HTMLElement) => c.querySelector("[data-layout='stacked']")!.firstElementChild!.firstElementChild as HTMLElement;

  it("lets the name flex on a role and on a group, so the other columns line up", () => {
    const { container: role } = render(() => <StackedRolePayRow name="Ana" {...base} />);
    const { container: group } = render(() => <StackedGroupPayRow name="Office" {...base} />);
    expect(nameColumn(role).style.width).toBe("");
    expect(nameColumn(role).style.minWidth).toBe("0px");
    expect(nameColumn(group).style.cssText).toBe(nameColumn(role).style.cssText);
  });

  it("always keeps a change's room, so the name's width does not change with it", () => {
    const [delta, setDelta] = createSignal("");
    const { container } = render(() => <StackedRolePayRow name="Ana" {...base} delta={delta()} onType={() => {}} />);
    const figures = () => container.querySelector<HTMLElement>("[data-row-amount]")!.parentElement!;
    const [before, width] = [figures(), figures().style.width];
    expect(width).toMatch(/px$/);
    setDelta("+4k");
    expect(figures()).toBe(before);
    expect(figures().style.width).toBe(width);
    expect(container.querySelector("[data-row-delta]")?.textContent).toBe("(+4k)");
  });
});

describe("stacked rows' track before the scale", () => {
  const row = (name: string) => <StackedRolePayRow name={name} value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} />;
  const leads = (c: HTMLElement) =>
    [...c.querySelectorAll<HTMLElement>(".sui-pay-slider")].map((el) => el.style.getPropertyValue("--sui-pay-slider-lead"));

  it("is as long as the indents that a row does not have", () => {
    const { container } = render(() => (
      <PayRowList levels={2}>
        {row("CEO")}
        <PayRowIndent>
          {row("Lead")}
          <PayRowIndent>{row("Ann")}</PayRowIndent>
        </PayRowIndent>
      </PayRowList>
    ));
    expect(leads(container)).toEqual(["28px", "14px", "0px"]);
  });
  it("is none in a list that states no levels", () => {
    const { container } = render(() => <PayRowList>{row("CEO")}<PayRowIndent>{row("Lead")}</PayRowIndent></PayRowList>);
    expect(leads(container)).toEqual(["0px", "0px"]);
  });
});

// ============================================
// MutationDial — the column of the payroll role-card mockup (2026-11-30).
//
// Top to bottom: the name with an icon after it, the 28px count line, the
// dial (or "No one yet"), the muted lines of figures, the amount you press to
// type (warning when off range), the flag line, then round Reset and Remove.
// A role's chevron sits on the column's edge. `DialScale` holds the shared
// scale's figures level with the tracks.
// ============================================
import { render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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
  entity: { id: "std", label: "Standard", old: 92_000, value: 92_000, range: [60_000, 140_000] },
  domain: [40_000, 160_000],
  height: 264,
  format: k,
  labels: DEFAULT_LABELS,
  readout: "hover",
  dragStep: 1000,
  keyStep: 1000,
  selected: false,
  onMeasure: () => {},
  onMove: () => {},
  onCommit: () => {},
};

/** Every element whose inline style has this value for this property. */
const styled = (root: HTMLElement, prop: string, value: string): HTMLElement[] =>
  [...root.querySelectorAll<HTMLElement>("*")].filter((el) => el.style.getPropertyValue(prop) === value);

describe("MutationDial — the mockup column", () => {
  it("prints the muted figures above the amount", () => {
    const { container } = render(() => (
      <MutationDial {...base} footnote={"4 × $92k\n$368k"} onType={() => {}} />
    ));
    const text = container.textContent ?? "";
    const count = text.indexOf("4 × $92k");
    const total = text.indexOf("$368k");
    expect(count).toBeGreaterThanOrEqual(0);
    expect(total).toBeGreaterThan(count);
    // The amount is the last "$92k" in the column, after both muted lines.
    expect(text.lastIndexOf("$92k")).toBeGreaterThan(total);
  });

  it("says nothing of a new entity in hover mode: it just has no start marker", () => {
    const { container } = render(() => <MutationDial {...base} entity={{ ...base.entity, old: null }} />);
    expect(container.textContent).not.toContain("New");
    const titles = [...container.querySelectorAll("title")].map((t) => t.textContent ?? "");
    expect(titles.filter((t) => t.startsWith("Started at"))).toHaveLength(0);
  });

  it("puts an icon after the name and an edge action on the column", () => {
    const { getByTestId } = render(() => (
      <MutationDial
        {...base}
        headerAction={
          <button type="button" data-testid="split">
            s
          </button>
        }
        edgeAction={
          <button type="button" data-testid="chevron">
            c
          </button>
        }
      />
    ));
    const name = getByTestId("split").previousElementSibling as HTMLElement;
    expect(name.textContent).toContain("Standard");
    expect(getByTestId("chevron").parentElement?.style.position).toBe("relative");
  });

  it("holds a 28px count line, filled or not", () => {
    const filled = render(() => <MutationDial {...base} subheader={<span>4</span>} />);
    const held = render(() => <MutationDial {...base} subheader={null} />);
    expect(styled(filled.container, "min-height", "28px")).toHaveLength(1);
    expect(styled(held.container, "min-height", "28px")).toHaveLength(1);
  });

  it("draws the amount in the warning tone when the value is off range", () => {
    const { container } = render(() => (
      <MutationDial {...base} entity={{ ...base.entity, value: 150_000 }} onType={() => {}} />
    ));
    const field = container.querySelector("[data-tone='warning']") as HTMLElement;
    expect(field).toBeTruthy();
    expect(field.getAttribute("data-size")).toBe("lg");
  });

  it("names the start marker's figure on hover once moved", () => {
    const { container } = render(() => <MutationDial {...base} entity={{ ...base.entity, value: 100_000 }} />);
    const titles = [...container.querySelectorAll("title")].map((t) => t.textContent);
    expect(titles).toContain("Started at $92k");
  });

  it("shows words in place of the dial and keeps its height", () => {
    const { container } = render(() => <MutationDial {...base} empty="No one yet" />);
    expect(container.querySelector(".sui-marked-slider")).toBeNull();
    const box = styled(container, "height", "264px");
    expect(box).toHaveLength(1);
    expect(box[0]?.textContent).toBe("No one yet");
  });

  it("rules the summary column's right edge", () => {
    const { container } = render(() => <MutationDial {...base} ruled />);
    expect((container.firstElementChild as HTMLElement).style.borderRight).toContain("dashed");
  });

  it("draws an unnamed group's placeholder name in italic", () => {
    const { container } = render(() => (
      <MutationDial {...base} entity={{ ...base.entity, label: "unnamed" }} nameTone="anonymous" />
    ));
    const name = container.querySelector("[data-dial-name]") as HTMLElement;
    expect(name.style.fontStyle).toBe("italic");
  });

  it("ends with round Reset and Remove buttons, Reset greyed until changed", () => {
    const { getByRole } = render(() => (
      <MutationDial {...base} onReset={() => {}} onRemove={() => {}} changed={false} />
    ));
    const reset = getByRole("button", { name: "Reset Standard" }) as HTMLButtonElement;
    const remove = getByRole("button", { name: "Remove Standard" }) as HTMLButtonElement;
    expect(reset.disabled).toBe(true);
    expect(remove.style.borderRadius).toBe("50%");
  });
});

describe("DialScale", () => {
  it("prints the top figure over the bottom, beside a track as tall as the dials", () => {
    const { container } = render(() => <DialScale high="$160k" low="$40k" height={264} />);
    const track = styled(container, "height", "264px");
    expect(track[0]?.textContent).toBe("$160k$40k");
    expect((container.firstElementChild as HTMLElement).getAttribute("aria-hidden")).toBe("true");
  });
});

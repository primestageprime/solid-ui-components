// ============================================
// MutationDial — the header fits its column, and the flag line holds its place.
//
// A dial's column is as wide as its dial (DialStack, 88px). Its header (the
// name and a chevron or badge beside it) must stay inside that width, so the
// name shrinks rather than running into the next column. And a status badge
// (Off range) sits on a line of its own under the amount, which is kept
// whether or not the badge shows, so a card's columns stay one height.
// ============================================
import { render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { MutationDial, type MutationDialProps } from "./dial";
import { DEFAULT_LABELS } from "./labels";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const base: MutationDialProps = {
  entity: {
    id: "tech",
    label: "Field Technician",
    old: 60_000,
    value: 60_000,
    range: [40_000, 160_000],
  },
  domain: [40_000, 160_000],
  height: 260,
  format: (v) => `$${Math.round(v / 1000)}K`,
  labels: DEFAULT_LABELS,
  dragStep: 1000,
  keyStep: 1000,
  selected: false,
  onMeasure: () => {},
  onMove: () => {},
  onCommit: () => {},
};

/** Every element in the column whose inline height is the flag line's. */
const flagLines = (root: HTMLElement): HTMLElement[] =>
  [...root.querySelectorAll<HTMLElement>("*")].filter(
    (el) => el.style.height === "20px",
  );

describe("MutationDial — header", () => {
  it("caps the row holding the name and its action at the column's width", () => {
    const { getByTestId } = render(() => (
      <MutationDial
        {...base}
        headerAction={
          <button type="button" data-testid="chevron">
            ›
          </button>
        }
      />
    ));
    const row = getByTestId("chevron").parentElement as HTMLElement;
    expect(row.style.maxWidth).toBe("100%");
    expect(row.style.minWidth).toMatch(/^0(px)?$/);
  });
});

describe("MutationDial — flag", () => {
  it("draws no flag line when the prop is omitted", () => {
    const { container } = render(() => <MutationDial {...base} />);
    expect(flagLines(container)).toHaveLength(0);
  });

  it("holds an empty flag line for null", () => {
    const { container } = render(() => <MutationDial {...base} flag={null} />);
    const lines = flagLines(container);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.textContent).toBe("");
  });

  it("draws the badge on that line", () => {
    const { container } = render(() => (
      <MutationDial {...base} flag={<span>Off range</span>} />
    ));
    const lines = flagLines(container);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.textContent).toBe("Off range");
  });
});

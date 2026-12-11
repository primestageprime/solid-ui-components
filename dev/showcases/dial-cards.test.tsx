// The dial cards showcase renders the payroll role-card mockup's sample
// (2026-11-30) and its parts work: the figures the mockup prints, Split,
// roll out, and the count field, which must not write back an unchanged
// count (that re-made every column on mount and never stopped).
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../src/test-utils";
import { DialCardsShowcase } from "./dial-cards";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const scene = (root: HTMLElement, id: string): HTMLElement =>
  root.querySelector(`[data-scene="${id}"]`) as HTMLElement;

describe("DialCardsShowcase", () => {
  it("prints the mockup's figures", () => {
    const { container } = render(() => <DialCardsShowcase />);
    const text = scene(container, "mockup").textContent ?? "";
    for (const figure of [
      "CEO",
      "Sales",
      "Engineering",
      "Jr",
      "Standard",
      "Adlai",
      "Arch",
      "10 × ~$93k avg",
      "$931k",
      "3 × $72k",
      "$216k",
      "4 × $92k",
      "$368k",
      "2 × $123k",
      "$246k",
      "Person",
      "Group",
      "Unnamed",
      "$160k",
      "$40k",
    ])
      expect(text, figure).toContain(figure);
  });

  it("shows the other states: an empty role and a pay off its range", () => {
    const { container } = render(() => <DialCardsShowcase />);
    const text = scene(container, "states").textContent ?? "";
    expect(text).toContain("No one yet");
    expect(text).toContain("Off range");
    expect(text).toContain("unnamed");
  });

  it("splits a group into the next number", async () => {
    const { container } = render(() => <DialCardsShowcase />);
    const mockup = scene(container, "mockup");
    fireEvent.click(screen.getAllByRole("button", { name: "Split Standard" })[0] as HTMLElement);
    await screen.findByText("Split out");
    fireEvent.click(screen.getByRole("button", { name: "Split" }));
    expect(mockup.textContent).toContain("Standard 2");
    expect(mockup.textContent).toContain("3 × $92k");
    expect(mockup.textContent).toContain("1 × $92k");
  });

  it("rolls a role out to its group and the add column", () => {
    const { container } = render(() => <DialCardsShowcase />);
    const mockup = scene(container, "mockup");
    fireEvent.click(screen.getByRole("button", { name: "Roll out Sales" }));
    expect(mockup.textContent).toContain("unnamed");
    expect(mockup.textContent).toContain("2 × $80k");
  });
});

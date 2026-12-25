import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { FillSimplePanel, SimplePanel } from "./variants";

describe("FillSimplePanel", () => {
  it("is SimplePanel plus the fill class", () => {
    const { container } = render(() => (
      <>
        <SimplePanel>plain</SimplePanel>
        <FillSimplePanel>fill</FillSimplePanel>
      </>
    ));
    const [plain, fill] = Array.from(container.children);
    expect(plain.classList.contains("sui-panel--fill")).toBe(false);
    fill.classList.remove("sui-panel--fill");
    expect(fill.className).toBe(plain.className);
  });
});

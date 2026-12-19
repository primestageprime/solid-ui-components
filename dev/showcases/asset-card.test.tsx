// The AssetCard showcase must render and settle. Its page rebuilds every
// asset on each edit, and AssetDetails' number fields report their value as
// they mount: forwarding that echo remounted the fields, which echoed again,
// and the tab hung (2026-12-18).
import { render } from "@solidjs/testing-library";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../src/test-utils";
import { AssetCardShowcase } from "./asset-card";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

describe("AssetCardShowcase", () => {
  it("renders both cards and settles", () => {
    const { container } = render(() => <AssetCardShowcase />);
    expect(container.textContent).toContain("1. Excavator");
    expect(container.textContent).toContain("2. Crew van");
  }, 10_000);
});

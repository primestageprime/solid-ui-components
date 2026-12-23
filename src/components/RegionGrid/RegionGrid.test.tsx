import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { RegionGrid, arrangementAt } from "./index";

describe("arrangementAt", () => {
  it("is narrow below mediumAt, medium below wideAt, wide from wideAt", () => {
    expect(arrangementAt(899, 900, 1400)).toBe("narrow");
    expect(arrangementAt(900, 900, 1400)).toBe("medium");
    expect(arrangementAt(1399, 900, 1400)).toBe("medium");
    expect(arrangementAt(1400, 900, 1400)).toBe("wide");
  });
});

describe("RegionGrid", () => {
  it("draws the three named regions, and marks a grid with no aside", () => {
    const { container, unmount } = render(() => (
      <RegionGrid side={<p>S</p>} main={<p>M</p>} aside={<p>A</p>} />
    ));
    const regions = [...container.querySelectorAll("[data-region]")].map((e) =>
      e.getAttribute("data-region"),
    );
    expect(regions).toEqual(["side", "main", "aside"]);
    expect(
      container.querySelector("[data-region-grid]")?.getAttribute("data-aside"),
    ).toBe("some");
    unmount();
    const two = render(() => <RegionGrid side={<p>S</p>} main={<p>M</p>} />);
    expect(two.container.querySelector("[data-region='aside']")).toBeNull();
    expect(
      two.container
        .querySelector("[data-region-grid]")
        ?.getAttribute("data-aside"),
    ).toBe("none");
  });
});

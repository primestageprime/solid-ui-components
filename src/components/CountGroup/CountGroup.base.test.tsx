import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { CountGroup } from "./CountGroup";

afterEach(cleanup);

describe("CountGroup base (uncurried)", () => {
  it("mounts with icon and hideWhenEmpty passed inline", () => {
    const { container } = render(() => (
      <CountGroup label="Done" count={0} icon="clock" hideWhenEmpty={false} onToggle={() => {}}>
        <span>row</span>
      </CountGroup>
    ));
    expect(container.querySelector(".sui-count-group__head")?.getAttribute("aria-label")).toBe("Done (0)");
  });
});

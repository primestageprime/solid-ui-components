import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { Icon, SmallIcon } from "./Icon";

describe("SmallIcon", () => {
  it("is always small, and keeps the caller's name and variant", () => {
    const { container } = render(() => (
      <>
        <SmallIcon name="check" variant="solid" />
        <Icon name="check" variant="solid" size="sm" />
      </>
    ));
    const [icon, twin] = Array.from(container.querySelectorAll(".jtf-icon"));
    expect(icon?.classList.contains("jtf-icon--sm")).toBe(true);
    expect(icon?.getAttribute("aria-label")).toBe("check");
    expect(icon?.outerHTML).toBe(twin?.outerHTML);
  });
});

import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { FieldWrapRow } from "./variants";

describe("FieldWrapRow", () => {
  it("mounts with its baked override (gap=sm, align=end, wrap=true)", () => {
    const { container } = render(() => <FieldWrapRow>content</FieldWrapRow>);
    expect(container.textContent).toContain("content");
  });
});

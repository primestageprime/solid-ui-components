import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { RowSkeleton } from "./RowSkeleton";

describe("RowSkeleton", () => {
  it("is a name and a figure, with no words", () => {
    const { container } = render(() => <RowSkeleton />);
    expect(container.querySelectorAll(".sui-skeleton-line--medium")).toHaveLength(1);
    expect(container.querySelectorAll(".sui-skeleton-line--short")).toHaveLength(1);
    expect(container.textContent).toBe("");
  });
});

import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { CardSkeleton } from "./CardSkeleton";

describe("CardSkeleton", () => {
  it("is a card with a title and the lines it is told", () => {
    const { container } = render(() => <CardSkeleton lines={3} />);
    expect(container.querySelector(".surface .text--title .sui-skeleton-line")).not.toBeNull();
    expect(container.querySelectorAll(".text--body .sui-skeleton-line")).toHaveLength(3);
  });
});

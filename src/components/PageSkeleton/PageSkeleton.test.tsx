import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { PageSkeleton } from "./PageSkeleton";

describe("PageSkeleton", () => {
  it("is a title, cards and a table, with no words", () => {
    const { container } = render(() => <PageSkeleton />);
    expect(container.querySelector("h1 .sui-skeleton-line")).not.toBeNull();
    expect(container.querySelectorAll(".surface")).toHaveLength(3);
    expect(container.querySelectorAll("table")).toHaveLength(1);
    expect(container.textContent).toBe("");
  });

  it("draws a title it is given", () => {
    render(() => <PageSkeleton title="Orders" />);
    expect(screen.getByRole("heading", { name: "Orders" })).toBeTruthy();
  });
});

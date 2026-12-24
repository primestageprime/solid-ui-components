import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ArticlePage } from "./index";

const draw = (notice?: string) =>
  render(() => (
    <ArticlePage
      title="Terms"
      source={"First words.\n\n## Use\n\nMore words."}
      back={{ href: "/", label: "Back" }}
      {...(notice ? { notice } : {})}
    />
  ));

describe("ArticlePage", () => {
  it("shows the notice, the title, the text and the way out, in that order", () => {
    const { container } = draw("A draft.");
    expect(container.textContent?.replace(/\s+/g, " ")).toMatch(
      /^A draft\. ?Terms ?First words\. ?Use ?More words\. ?← Back$/,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Terms");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Use");
    expect(
      screen.getByRole("link", { name: "← Back" }).getAttribute("href"),
    ).toBe("/");
  });

  it("shows no notice when there is none", () => {
    expect(draw().container.textContent).toMatch(/^Terms/);
  });
});

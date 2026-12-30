import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { ChartTitle, wordsOf } from "./ChartTitle";

describe("ChartTitle", () => {
  it("puts words on one line that clips, with all of them in the page", () => {
    const { container } = render(() => (
      <ChartTitle data-stacked-title="upper">Cash Flow · A long name</ChartTitle>
    ));
    const title = container.querySelector("[data-stacked-title=upper]");
    expect(title?.textContent).toBe("Cash Flow · A long name");
    expect(title?.querySelector(".sui-ellipsis-text")).not.toBeNull();
  });

  it("leaves a title with a part that is not text as it is", () => {
    const { container } = render(() => (
      <ChartTitle>
        Cash Flow <button type="button">Rename</button>
      </ChartTitle>
    ));
    expect(container.querySelector(".sui-ellipsis-text")).toBeNull();
    expect(container.querySelectorAll("button")).toHaveLength(1);
  });

  it("follows its words without a new element", () => {
    const [name, setName] = createSignal("One");
    const { container } = render(() => <ChartTitle>{name()}</ChartTitle>);
    const before = container.querySelector(".sui-ellipsis-text");
    setName("Two");
    expect(container.textContent).toBe("Two");
    expect(container.querySelector(".sui-ellipsis-text")).toBe(before);
  });
});

it("reads the words of a title in parts", () => {
  expect(wordsOf(["Week ", 12])).toBe("Week 12");
  expect(wordsOf(["Week ", document.createElement("b")])).toBeNull();
  expect(wordsOf(undefined)).toBeNull();
});

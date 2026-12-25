import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  QuietShareBarList,
  ShareBarColumns,
  StrongShareBarList,
} from "./index";

const PARTS = [
  { label: "Retail", size: 400, value: "$400", share: "80%" },
  { label: "Repairs", size: 100, value: "$100", share: "20%" },
];
const widths = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("[aria-hidden] [style*='width']")].map(
    (el) => el.style.width,
  );

describe("ShareBarList", () => {
  it("draws each bar against the largest part, and says the share it is given", () => {
    const { container } = render(() => (
      <StrongShareBarList title="In" total="$500 /mo" parts={PARTS} />
    ));
    expect(container.textContent).toBe(
      "In $500 /moRetail$40080%Repairs$10020%",
    );
    expect(widths(container)).toEqual(["100%", "25%"]);
  });

  it("says None for a list with no parts", () => {
    const { container } = render(() => (
      <ShareBarColumns>
        <QuietShareBarList title="Out" total="$0 /mo" parts={[]} />
      </ShareBarColumns>
    ));
    expect(container.textContent).toBe("Out $0 /moNone");
  });
});

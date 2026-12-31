import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ReplyComposer } from "./ReplyComposer";

describe("ReplyComposer base (uncurried)", () => {
  it("mounts with rows passed inline and names the textarea from label", () => {
    const { container } = render(() => (
      <ReplyComposer verb="Send" rows={5} label="Answer" />
    ));
    const ta = container.querySelector("textarea");
    expect(ta?.rows).toBe(5);
    expect(ta?.getAttribute("aria-label")).toBe("Answer");
    expect(container.querySelector('[role="alertdialog"]')).toBeTruthy();
  });
});

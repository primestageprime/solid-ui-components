import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render } from "@solidjs/testing-library";
import { SmallModal } from "./variants";

afterEach(cleanup);

describe("SmallModal", () => {
  it("draws the dialog at the small size, and only while open", () => {
    render(() => (
      <SmallModal open onClose={() => {}} title="Rename">
        content
      </SmallModal>
    ));
    const modal = document.body.querySelector(".sui-modal");
    expect(modal?.classList.contains("sui-modal--sm")).toBe(true);
    expect(modal?.textContent).toContain("content");
    cleanup();
    render(() => <SmallModal open={false} onClose={() => {}}>content</SmallModal>);
    expect(document.body.querySelector(".sui-modal")).toBeNull();
  });
});

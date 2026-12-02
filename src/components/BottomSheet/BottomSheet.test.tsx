import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@solidjs/testing-library";
import { BottomSheet } from "./index";

describe("BottomSheet", () => {
  it("does not render body children when closed", () => {
    const { queryByText } = render(() => (
      <BottomSheet open={false} onClose={() => {}}>
        <span>sheet body content</span>
      </BottomSheet>
    ));
    expect(queryByText("sheet body content")).toBeNull();
  });

  it("renders body children when open", () => {
    const { queryByText } = render(() => (
      <BottomSheet open={true} onClose={() => {}}>
        <span>sheet body content</span>
      </BottomSheet>
    ));
    expect(queryByText("sheet body content")).toBeTruthy();
  });

  it("fill adds the fill class to the sheet; the default does not", () => {
    const { container } = render(() => (
      <>
        <BottomSheet open onClose={() => {}} fill label="filled">
          <span>a</span>
        </BottomSheet>
        <BottomSheet open onClose={() => {}} label="fitted">
          <span>b</span>
        </BottomSheet>
      </>
    ));
    const [filled, fitted] = Array.from(container.querySelectorAll(".sui-bottom-sheet"));
    expect(filled.classList.contains("sui-bottom-sheet--fill")).toBe(true);
    expect(fitted.classList.contains("sui-bottom-sheet--fill")).toBe(false);
  });

  it("fires onClose when the grabber is clicked", () => {
    const onClose = vi.fn();
    const { container } = render(() => (
      <BottomSheet open={true} onClose={onClose}>
        <span>body</span>
      </BottomSheet>
    ));
    const grabber = container.querySelector(".sui-bottom-sheet__grabber")!;
    fireEvent.click(grabber);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("fires onClose on a direct scrim click", () => {
    const onClose = vi.fn();
    const { container } = render(() => (
      <BottomSheet open={true} onClose={onClose}>
        <span>body</span>
      </BottomSheet>
    ));
    const scrim = container.querySelector(".sui-bottom-sheet-scrim")!;
    // A direct click on the scrim element itself (target === currentTarget).
    fireEvent.click(scrim);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does NOT fire onClose when the sheet body is clicked", () => {
    const onClose = vi.fn();
    const { getByText } = render(() => (
      <BottomSheet open={true} onClose={onClose}>
        <span>body content</span>
      </BottomSheet>
    ));
    // Clicking inside the sheet body must not bubble up to a scrim dismiss.
    fireEvent.click(getByText("body content"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("applies the open modifier class only when open", () => {
    const { container, unmount } = render(() => (
      <BottomSheet open={false} onClose={() => {}} />
    ));
    expect(container.querySelector(".sui-bottom-sheet--open")).toBeNull();
    unmount();

    const reopened = render(() => (
      <BottomSheet open={true} onClose={() => {}} />
    ));
    expect(
      reopened.container.querySelector(".sui-bottom-sheet--open"),
    ).toBeTruthy();
  });

  it("uses the label prop as the dialog aria-label", () => {
    const { container } = render(() => (
      <BottomSheet open={true} onClose={() => {}} label="Filter options" />
    ));
    const dialog = container.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute("aria-label")).toBe("Filter options");
  });

  it("hides the closed sheet, so a container that does not clip never shows its grabber", () => {
    const css = readFileSync(join(__dirname, "BottomSheet.css"), "utf8");
    const rule = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf("}", css.indexOf(`${sel} {`)));
    expect(rule(".sui-bottom-sheet")).toMatch(/visibility:\s*hidden/);
    expect(rule(".sui-bottom-sheet--open")).toMatch(/visibility:\s*visible/);
  });

  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r(undefined)));

  it("focuses the body's first field on open", async () => {
    const { getByPlaceholderText } = render(() => (
      <BottomSheet open onClose={() => {}}>
        <input placeholder="filter" />
      </BottomSheet>
    ));
    await nextFrame();
    expect(document.activeElement).toBe(getByPlaceholderText("filter"));
  });

  it('with initialFocus="container", focuses the body, not its field', async () => {
    const { container } = render(() => (
      <BottomSheet open onClose={() => {}} initialFocus="container">
        <input placeholder="filter" />
      </BottomSheet>
    ));
    await nextFrame();
    expect(document.activeElement).toBe(container.querySelector(".sui-bottom-sheet__body"));
  });
});

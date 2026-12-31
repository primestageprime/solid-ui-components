import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { HEIGHT_REVEAL_MS, HeightReveal } from "./HeightReveal";
import { Collapsible } from "./variants";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const isInert = (el: Element): boolean =>
  (el as HTMLElement & { inert?: boolean }).inert === true;

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "HeightReveal.css"),
  "utf8",
);

const box = (container: HTMLElement) => container.querySelector(".sui-height-reveal")!;

describe("Collapsible", () => {
  it("is a kept-mounted HeightReveal: the children are in the DOM while shut, inert and hidden", () => {
    const { container, queryByText } = render(() => (
      <Collapsible when={false}>
        <span>body</span>
      </Collapsible>
    ));
    expect(queryByText("body")).toBeTruthy();
    expect(box(container).classList.contains("sui-height-reveal--kept")).toBe(true);
    expect(box(container).classList.contains("sui-height-reveal--open")).toBe(false);
    expect(isInert(box(container))).toBe(true);
    expect(box(container).getAttribute("aria-hidden")).toBe("true");
  });

  it("law: a close then an open is the identity on the children's state (a draft survives)", () => {
    vi.useFakeTimers();
    const [open, setOpen] = createSignal(true);
    const { container } = render(() => (
      <Collapsible when={open()}>
        <textarea aria-label="Reply" />
      </Collapsible>
    ));
    const field = container.querySelector("textarea")!;
    fireEvent.input(field, { target: { value: "ship it by Friday" } });
    setOpen(false);
    vi.advanceTimersByTime(HEIGHT_REVEAL_MS * 2);
    setOpen(true);
    vi.advanceTimersByTime(HEIGHT_REVEAL_MS * 2);
    expect(container.querySelector("textarea")).toBe(field);
    expect(field.value).toBe("ship it by Friday");
  });

  it("un-inerts and un-hides when it opens", () => {
    const [open, setOpen] = createSignal(false);
    const { container } = render(() => (
      <Collapsible when={open()}>
        <button type="button">act</button>
      </Collapsible>
    ));
    setOpen(true);
    expect(isInert(box(container))).toBe(false);
    expect(box(container).getAttribute("aria-hidden")).toBeNull();
    expect(box(container).classList.contains("sui-height-reveal--open")).toBe(true);
  });

  it("differs from the base only in mounting: HeightReveal still unmounts shut children", () => {
    const { queryByText } = render(() => (
      <HeightReveal when={false}>
        <span>body</span>
      </HeightReveal>
    ));
    expect(queryByText("body")).toBeNull();
  });

  it("hides shut children from the tab order with visibility, timed by the same token", () => {
    expect(css).toMatch(/\.sui-height-reveal--kept\s*\{[^}]*visibility: hidden;/);
    expect(css).toMatch(/visibility var\(--sui-duration-reveal\)/);
    expect(css).toMatch(
      /\.sui-height-reveal--kept\.sui-height-reveal--open\s*\{\s*visibility: visible;/,
    );
  });
});

import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { SLIDE_REVEAL_MS, SlideReveal } from "./SlideReveal";

afterEach(cleanup);

/** `inert` is set as the DOM property (jsdom does not reflect it). */
const isInert = (el: Element): boolean =>
  (el as HTMLElement & { inert?: boolean }).inert === true;

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "SlideReveal.css"),
  "utf8",
);

describe("SlideReveal", () => {
  it("keeps its children mounted but inert and hidden while collapsed", () => {
    const { container } = render(() => (
      <SlideReveal when={false}>
        <button type="button">Save</button>
      </SlideReveal>
    ));
    const root = container.querySelector(".sui-slide-reveal")!;
    expect(container.querySelector("button")).toBeTruthy();
    expect(isInert(root)).toBe(true);
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.classList.contains("sui-slide-reveal--open")).toBe(false);
  });

  it("opens and closes with `when`, dropping inert while open", () => {
    const [open, setOpen] = createSignal(false);
    const { container } = render(() => (
      <SlideReveal when={open()}>
        <span>x</span>
      </SlideReveal>
    ));
    const root = container.querySelector(".sui-slide-reveal")!;
    setOpen(true);
    expect(root.classList.contains("sui-slide-reveal--open")).toBe(true);
    expect(isInert(root)).toBe(false);
    expect(root.hasAttribute("aria-hidden")).toBe(false);
    setOpen(false);
    expect(isInert(root)).toBe(true);
  });

  it("animates its own width 0fr ↔ 1fr in 180ms, and not at all under reduced motion", () => {
    expect(css).toMatch(/grid-template-columns 180ms/);
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\)\s*\{\s*\.sui-slide-reveal\s*\{\s*transition: none/,
    );
  });
});

describe("SlideReveal settled", () => {
  it("clips while it slides open, and settles a slide's length later", async () => {
    vi.useFakeTimers();
    try {
      const [open, setOpen] = createSignal(false);
      const { container } = render(() => (
        <SlideReveal when={open()}>
          <span>x</span>
        </SlideReveal>
      ));
      const root = container.querySelector(".sui-slide-reveal")!;
      setOpen(true);
      expect(root.classList.contains("sui-slide-reveal--open")).toBe(true);
      expect(root.classList.contains("sui-slide-reveal--settled")).toBe(false);
      vi.advanceTimersByTime(SLIDE_REVEAL_MS);
      expect(root.classList.contains("sui-slide-reveal--settled")).toBe(true);
      setOpen(false);
      expect(root.classList.contains("sui-slide-reveal--settled")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("is settled at once when it mounts open", () => {
    const { container } = render(() => (
      <SlideReveal when={true}>
        <span>x</span>
      </SlideReveal>
    ));
    expect(
      container
        .querySelector(".sui-slide-reveal")!
        .classList.contains("sui-slide-reveal--settled"),
    ).toBe(true);
  });

  it("lets a settled box's children draw past its sides", () => {
    expect(css).toMatch(
      /\.sui-slide-reveal--settled > \.sui-slide-reveal__inner \{\s*overflow-x: visible;/,
    );
  });
});

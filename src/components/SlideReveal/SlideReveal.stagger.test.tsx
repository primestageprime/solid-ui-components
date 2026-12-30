// ============================================
// SlideReveal `order` — sibling reveals open one after another, and each
// slides its children in from the left (the group open animation, owner
// 2026-12-03).
// ============================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup } from "@solidjs/testing-library";
import { For } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  SLIDE_REVEAL_MS,
  SlideReveal,
  openStaggerMs,
  staggerDelayMs,
  staggerStepMs,
} from "./SlideReveal";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "SlideReveal.css"),
  "utf8",
);

/** `count` ordered reveals in one parent, plus one without an order. */
const mountRun = (count: number) => {
  const [open, setOpen] = createSignal(false);
  const { container } = render(() => (
    <div>
      <For keyed={false} each={Array.from({ length: count }, (_, i) => i)}>
        {(i) => (
          <SlideReveal when={open()} order={i()}>
            <span>{`col ${i()}`}</span>
          </SlideReveal>
        )}
      </For>
      <SlideReveal when={open()}>
        <span>plus</span>
      </SlideReveal>
    </div>
  ));
  const reveals = Array.from(
    container.querySelectorAll<HTMLElement>(".sui-slide-reveal"),
  );
  const delay = (i: number): string =>
    reveals[i]?.style.getPropertyValue("--sui-slide-reveal-delay") ?? "";
  return { container, reveals, delay, setOpen };
};

describe("staggerStepMs", () => {
  it("is 80ms, less when the run is long, so the last starts by 400ms", () => {
    expect(staggerStepMs(1)).toBe(0);
    expect(staggerStepMs(2)).toBe(80);
    expect(staggerStepMs(6)).toBe(80);
    expect(staggerStepMs(7)).toBe(66);
    expect(staggerDelayMs(6, 7)).toBeLessThanOrEqual(400);
    expect(staggerDelayMs(10, 11)).toBe(400);
  });
});

describe("SlideReveal order", () => {
  it("opens each ordered sibling its step after the one before", () => {
    const { delay, setOpen, reveals } = mountRun(3);
    expect(delay(0)).toBe("");
    setOpen(true);
    expect(delay(0)).toBe("");
    expect(delay(1)).toBe("80ms");
    expect(delay(2)).toBe("160ms");
    // A reveal with no order opens at once, and has no slide.
    expect(delay(3)).toBe("");
    expect(reveals[3]?.classList.contains("sui-slide-reveal--slide")).toBe(
      false,
    );
    expect(reveals[2]?.classList.contains("sui-slide-reveal--slide")).toBe(
      true,
    );
  });

  it("closes with no wait", () => {
    const { delay, setOpen } = mountRun(3);
    setOpen(true);
    setOpen(false);
    expect(delay(2)).toBe("");
  });

  it("settles only after its wait AND its slide", () => {
    vi.useFakeTimers();
    const { reveals, setOpen } = mountRun(3);
    const settled = (i: number): boolean =>
      reveals[i]?.classList.contains("sui-slide-reveal--settled") ?? false;
    setOpen(true);
    vi.advanceTimersByTime(SLIDE_REVEAL_MS);
    expect(settled(0)).toBe(true);
    expect(settled(2)).toBe(false);
    vi.advanceTimersByTime(160);
    expect(settled(2)).toBe(true);
  });

  it("tells a parent how long the open run takes: the last wait plus the slide", () => {
    const { container, setOpen } = mountRun(3);
    expect(openStaggerMs(container)).toBe(0);
    setOpen(true);
    expect(openStaggerMs(container)).toBe(160 + SLIDE_REVEAL_MS);
  });

  it("has no wait and no slide under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
    }));
    const { container, delay, setOpen } = mountRun(3);
    setOpen(true);
    expect(delay(2)).toBe("");
    expect(openStaggerMs(container)).toBe(0);
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\)[\s\S]*\.sui-slide-reveal--slide > \.sui-slide-reveal__inner \{\s*transform: none;\s*transition: none;/,
    );
  });

  it("slides the children from 28px left, and drops the transform once settled", () => {
    expect(css).toMatch(
      /\.sui-slide-reveal--slide > \.sui-slide-reveal__inner \{\s*transform: translateX\(-28px\);\s*transition: transform 180ms ease-out;/,
    );
    expect(css).toMatch(
      /\.sui-slide-reveal--open \{[^}]*transition-delay: var\(--sui-slide-reveal-delay, 0ms\);/,
    );
    expect(css).toMatch(
      /\.sui-slide-reveal--slide\.sui-slide-reveal--settled > \.sui-slide-reveal__inner \{\s*transform: none;/,
    );
  });
});

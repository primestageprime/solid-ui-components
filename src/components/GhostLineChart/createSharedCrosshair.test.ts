import { createRoot } from "solid-js";
import { describe, expect, it } from "vitest";
import { createSharedCrosshair, crosshairTimeFor } from "./createSharedCrosshair";

const run = <T,>(fn: () => T): T => createRoot((dispose) => {
  const out = fn();
  dispose();
  return out;
});

describe("createSharedCrosshair", () => {
  it("starts cleared", () => {
    run(() => {
      const c = createSharedCrosshair();
      expect(c.time()).toBeNull();
      expect(c.source()).toBeNull();
    });
  });
  it("set then read returns the same time and source", () => {
    run(() => {
      const c = createSharedCrosshair();
      c.set(1000, "a");
      expect(c.time()).toBe(1000);
      expect(c.source()).toBe("a");
    });
  });
  it("the latest set wins", () => {
    run(() => {
      const c = createSharedCrosshair();
      c.set(1000, "a");
      c.set(2000, "b");
      expect(c.time()).toBe(2000);
      expect(c.source()).toBe("b");
    });
  });
  it("clear() with no source always clears", () => {
    run(() => {
      const c = createSharedCrosshair();
      c.set(1000, "a");
      c.clear();
      expect(c.time()).toBeNull();
    });
  });
  it("clear(source) clears only when that source holds the time", () => {
    run(() => {
      const c = createSharedCrosshair();
      c.set(1000, "a");
      c.clear("b");
      expect(c.time()).toBe(1000);
      c.clear("a");
      expect(c.time()).toBeNull();
    });
  });
  it("clear is idempotent", () => {
    run(() => {
      const c = createSharedCrosshair();
      c.clear();
      c.clear("x");
      expect(c.time()).toBeNull();
    });
  });
});

describe("crosshairTimeFor", () => {
  const d: [number, number] = [100, 200];
  it("null in, null out", () => expect(crosshairTimeFor(null, d)).toBeNull());
  it("inside the domain passes through", () => {
    expect(crosshairTimeFor(150, d)).toBe(150);
    expect(crosshairTimeFor(100, d)).toBe(100);
    expect(crosshairTimeFor(200, d)).toBe(200);
  });
  it("outside the domain is skipped", () => {
    expect(crosshairTimeFor(99, d)).toBeNull();
    expect(crosshairTimeFor(201, d)).toBeNull();
  });
  it("is idempotent", () => {
    for (const t of [null, 50, 150, 250])
      expect(crosshairTimeFor(crosshairTimeFor(t, d), d)).toBe(crosshairTimeFor(t, d));
  });
});

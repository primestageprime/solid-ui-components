// ============================================
// MarkedSlider glide — the drawn domain eases over GLIDE_MS, jumps during a
// drag, and lands on a timer when no frame comes.
// ============================================
import { createRoot } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Domain } from "./geometry";
import {
  GLIDE_MS,
  type GlideClock,
  createGlide,
  easeOut,
  lerpDomain,
} from "./glide";

const stepped = () => {
  let time = 0;
  const queue: (() => void)[] = [];
  return {
    clock: { now: () => time, frame: (tick: () => void) => queue.push(tick) },
    advance: (ms: number) => {
      time += ms;
      queue.splice(0).forEach((tick) => {
				tick();
			});
    },
  };
};

/** A glide in its own root, its effects settled before the test acts. */
const mount = (clock: GlideClock) =>
  createRoot((dispose) => {
    const [target, setTarget] = createSignal<Domain>([0, 100]);
    const [holding, setHolding] = createSignal(false);
    const shown = createGlide(target, holding, clock);
    return { shown, setTarget, setHolding, dispose };
  });

afterEach(() => {
  vi.useRealTimers();
});

describe("createGlide", () => {
  it("eases from the old domain to the new one over GLIDE_MS", () => {
    const { clock, advance } = stepped();
    const g = mount(clock);
    g.setTarget([0, 200]);
    expect(g.shown()).toEqual([0, 100]);
    advance(GLIDE_MS / 2);
    expect(g.shown()).toEqual(lerpDomain([0, 100], [0, 200], easeOut(0.5)));
    advance(GLIDE_MS);
    expect(g.shown()).toEqual([0, 200]);
    g.dispose();
  });

  it("jumps at once while a drag holds it", () => {
    const { clock } = stepped();
    const g = mount(clock);
    g.setHolding(true);
    g.setTarget([0, 200]);
    expect(g.shown()).toEqual([0, 200]);
    g.dispose();
  });

  it("snaps to the real domain when a drag starts mid-glide", () => {
    const { clock, advance } = stepped();
    const g = mount(clock);
    g.setTarget([0, 200]);
    advance(GLIDE_MS / 4);
    g.setHolding(true);
    expect(g.shown()).toEqual([0, 200]);
    g.dispose();
  });

  it("lands on a timer when no frame ever comes (a hidden tab)", () => {
    vi.useFakeTimers();
    const g = mount({ now: () => 0, frame: () => {} });
    g.setTarget([50, 150]);
    expect(g.shown()).toEqual([0, 100]);
    vi.advanceTimersByTime(GLIDE_MS + 40);
    expect(g.shown()).toEqual([50, 150]);
    g.dispose();
  });
});

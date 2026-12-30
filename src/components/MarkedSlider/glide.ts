// ============================================
// MarkedSlider glide — the drawn domain eases to a new domain (owner,
// 2026-12-02: the approved payroll prototype glides its dials for ~260ms
// when the shared axis zooms). Part of the MarkedSlider Primitive.
//
// ONLY THE DRAWING GLIDES. Kobalte, the reach and every emitted value use the
// real domain at once; the marks and the range caps follow the glided one.
// A DRAG NEVER GLIDES: while the pointer is down the drawing jumps to the
// real domain, because a mark easing under a pointer that is placing it is
// the drawing disagreeing with the hand.
//
// A FRAME MAY NEVER COME. A hidden tab suspends `requestAnimationFrame`, so a
// timer lands the glide at its end regardless; without rAF at all (SSR, a
// test without one) or with reduced motion asked for, the domain jumps.
// ============================================
import { effectOn, trackedEffect } from "../../internal/solid-compat";
import type { Accessor } from "solid-js";
import { createSignal, onCleanup } from "../../internal/solid-compat";
import type { Domain } from "./geometry";

/** How long a glide takes, in ms — the prototype's `ROLL_MS`. */
export const GLIDE_MS = 260;

/** Ease-out cubic: fast away from the old domain, gentle into the new. */
export const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/** The domain a fraction `t` of the way from `from` to `to`. */
export const lerpDomain = (from: Domain, to: Domain, t: number): Domain => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
];

const sameDomain = (a: Domain, b: Domain): boolean =>
  a[0] === b[0] && a[1] === b[1];

/** The clock and the frame source, injectable so a test can step them. */
export interface GlideClock {
  readonly now: () => number;
  readonly frame: ((tick: () => void) => unknown) | null;
}

const reducedMotion = (): boolean =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const defaultClock = (): GlideClock => ({
  now: () => performance.now(),
  frame:
    typeof requestAnimationFrame === "function" && !reducedMotion()
      ? (tick) => requestAnimationFrame(tick)
      : null,
});

/**
 * The domain to DRAW: `target`, eased over `GLIDE_MS` when it changes, and
 * `target` itself at once while `holding` (a drag) is true.
 */
export function createGlide(
  target: Accessor<Domain>,
  holding: Accessor<boolean>,
  clock: GlideClock = defaultClock(),
): Accessor<Domain> {
  const [shown, setShown] = createSignal<Domain>(target());
  /** Bumped by every glide, so a stale frame or timer does nothing. */
  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const land = (to: Domain): void => {
    run += 1;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    setShown(to);
  };

  effectOn(target,
      (to) => {
        if (sameDomain(to, shown())) return;
        if (holding() || clock.frame === null) {
          land(to);
          return;
        }
        run += 1;
        const mine = run;
        const from = shown();
        const start = clock.now();
        const frame = clock.frame;
        const tick = (): void => {
          if (mine !== run) return;
          const t = Math.min(1, (clock.now() - start) / GLIDE_MS);
          if (t >= 1) {
            land(to);
            return;
          }
          setShown(lerpDomain(from, to, easeOut(t)));
          frame(tick);
        };
        frame(tick);
        if (timer !== undefined) clearTimeout(timer);
        timer = setTimeout(() => {
          if (mine === run) land(to);
        }, GLIDE_MS + 40);
      },
      { defer: true },
    );

  // A drag that starts mid-glide snaps the drawing to the real domain.
  trackedEffect(() => {
    if (holding() && !sameDomain(shown(), target())) land(target());
  });

  onCleanup(() => {
    run += 1;
    if (timer !== undefined) clearTimeout(timer);
  });

  return shown;
}

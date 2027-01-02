// ============================================
// Motion player — the one place that touches the DOM. It resolves targets,
// measures them at call time, asks recipes.ts for the steps and plays them.
//
// THE CHANGE ALWAYS HAPPENS. A verb that is given a `change` runs it exactly
// once: with motion off, with no Web Animations, with an unknown id, in a
// hidden tab, or when another verb interrupts this one. Motion is decoration;
// a delete that waits for an animation must never be lost.
// ============================================
import { filter, flatMap, map, some } from "../fn";
import { activeMotionTheme } from "./preference";
import {
  type Box,
  type Moved,
  type Placed,
  recipe,
  type Scene,
  type Step,
  type Verb,
} from "./recipes";
import type { MotionTheme } from "./themes";

/**
 * What to animate: `"card-7"` or `"#card-7"` is an id, `".row"` is a class
 * (every match, in document order). An element, or a list of any of these, also
 * works. Targets are looked up each time a verb needs them.
 */
export type Target = string | Element | readonly Target[];

/** The DOM change that a verb animates. The verb runs it at the right moment. */
export type Change = () => unknown;

// ── Resolve and measure ───────────────────────────────────────────────────

const lookUp = (name: string): Element[] => {
  if (name.startsWith("."))
    return [...document.getElementsByClassName(name.slice(1))];
  const el = document.getElementById(name.replace(/^#/, ""));
  return el ? [el] : [];
};

export const resolve = (target: Target): Element[] => {
  if (typeof target === "string") return lookUp(target);
  if (target instanceof Element) return [target];
  return [...new Set(flatMap(resolve, target as readonly Target[]))];
};

/** Resolve what a verb is about. A name that matches nothing is a typo. */
const resolveNamed = (verb: Verb, target: Target): Element[] => {
  const els = resolve(target);
  if (import.meta.env?.DEV && els.length === 0)
    console.warn(`motion.${verb}: nothing on the page matches`, target);
  return els;
};

const boxOf = (el: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top, width, height };
};

const place = (el: Element): Placed<Element> => ({ item: el, box: boxOf(el) });

// An app that rebuilds its rows gives the same id a new element, so the id
// carries identity where there is one.
const identityOf = (el: Element): string | Element => el.id || el;

type Boxes = ReadonlyMap<string | Element, Box>;

const measure = (els: readonly Element[]): Boxes =>
  new Map(map((el) => [identityOf(el), boxOf(el)] as const, els));

const displaced = (before: Boxes, els: readonly Element[]): Moved<Element>[] =>
  flatMap((el) => {
    const from = before.get(identityOf(el));
    return from ? [{ ...place(el), from }] : [];
  }, els);

// ── Play ──────────────────────────────────────────────────────────────────

const running = new WeakMap<Element, Animation>();

/** Put elements back at rest, so that they can be measured there. */
const settle = (els: readonly Element[]): void => {
  for (const el of els) {
    running.get(el)?.cancel();
    running.delete(el);
  }
};

const canPlay = (): boolean =>
  !document.hidden && typeof Element.prototype.animate === "function";

/**
 * Arrivals fill backwards: each waits its turn in its first frame, without a
 * flash. Departures fill both ways: each also holds its last frame until the
 * change takes it off the page.
 */
const start = (
  { item, frames, ms, delayMs, easing }: Step<Element>,
  fill: "backwards" | "both",
): Animation => {
  const animation = item.animate(frames, {
    duration: ms,
    delay: delayMs,
    easing,
    fill,
  });
  running.set(item, animation);
  return animation;
};

/** How long past its due time a finish is waited for (the tab may be hidden). */
const GRACE_MS = 200;

const ended = (
  animations: readonly Animation[],
  steps: readonly Step<Element>[],
): Promise<unknown> => {
  if (animations.length === 0) return Promise.resolve();
  const due = Math.max(...map((s) => s.delayMs + s.ms, steps));
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise((done) => {
    timer = setTimeout(done, due + GRACE_MS);
  });
  // An interrupted animation rejects. That is an ending too.
  return Promise.race([
    Promise.allSettled(map((a) => a.finished, animations)),
    late,
  ]).finally(() => clearTimeout(timer));
};

const stepsFor = (
  verb: Verb,
  scene: Scene<Element>,
  theme: MotionTheme,
): Step<Element>[] => (canPlay() ? recipe(verb, scene, theme) : []);

interface Cast {
  subjects?: Target;
  origin?: Target;
  siblings?: Target;
  change?: Change;
}

/**
 * Where the subjects come from or go back to. The element itself is only passed
 * on when none of them is inside it: a mask on it would hide them too.
 */
const originOf = (
  verb: Verb,
  origin: Target | undefined,
  subjects: readonly Element[],
): Pick<Scene<Element>, "origin" | "originItem"> => {
  if (origin === undefined) return {};
  const [el] = resolveNamed(verb, origin);
  if (!el) return {};
  const holds = some((s) => el.contains(s), subjects);
  return { origin: boxOf(el), originItem: holds ? undefined : el };
};

/**
 * Change first, then animate to the new layout: create, insert, emerge,
 * siblings arrive, edit, sort. The siblings are measured before the change
 * WITH any motion still on them, so an interrupted slide carries on from where
 * it is on screen.
 */
export const arrive = async (verb: Verb, cast: Cast): Promise<void> => {
  const siblings = cast.siblings ?? [];
  const before = measure(resolve(siblings));
  const pending = cast.change?.();
  if (pending instanceof Promise) await pending;

  const subjects = cast.subjects ? resolveNamed(verb, cast.subjects) : [];
  const others = filter((el) => !subjects.includes(el), resolve(siblings));
  settle([...subjects, ...others, ...resolve(cast.origin ?? [])]);
  const steps = stepsFor(
    verb,
    {
      subjects: map(place, subjects),
      ...originOf(verb, cast.origin, subjects),
      moved: displaced(before, others),
    },
    activeMotionTheme(),
  );
  await ended(
    map((step) => start(step, "backwards"), steps),
    steps,
  );
};

/**
 * Animate first, then change: remove and delete. The subjects hold their last
 * frame until the change is made, and the siblings then close the gap.
 */
export const depart = async (verb: Verb, cast: Cast): Promise<void> => {
  const subjects = cast.subjects ? resolveNamed(verb, cast.subjects) : [];
  settle(subjects);
  const steps = stepsFor(
    verb,
    {
      subjects: map(place, subjects),
      ...originOf(verb, cast.origin, subjects),
      moved: [],
    },
    activeMotionTheme(),
  );
  const leaving = map((step) => start(step, "both"), steps);
  if (leaving.length > 0) await ended(leaving, steps);

  const release = () => {
    for (const animation of leaving) animation.cancel();
  };
  const change = async () => {
    try {
      await cast.change?.();
    } finally {
      release();
    }
  };
  await arrive("sort", { siblings: cast.siblings, change });
};

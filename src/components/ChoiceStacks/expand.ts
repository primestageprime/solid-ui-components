// expand — how the cards of ChoiceStacks move.
//
// A stack expands into its opened panel as ONE piece: a window grows from the
// stack to the whole panel, and what is in it slides out with it. Back is the
// same, the other way. The same cards in a new order slide to their places.
//
// Under reduced motion, or without `animate` (jsdom), nothing moves and the
// change is there at once.
import { filter, find, map } from "../../fn";

const TIMING = {
  duration: 280,
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  fill: "both",
} as const;
const LANDING_MS = 120;

interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** A copy of an element, and where the element was. */
interface Copy {
  readonly el: HTMLElement;
  readonly at: Box;
}

interface Spot {
  readonly left: number;
  readonly top: number;
}

export type Cards = readonly HTMLElement[];

const idOf = (card: HTMLElement): string => card.dataset.choiceCard ?? "";

const isStill = (): boolean =>
  typeof Element.prototype.animate !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const boxOf = (el: Element): Box => el.getBoundingClientRect();

/** The styles that put something at `box`, inside an element at `on`. */
const placed = (box: Box, on: Box) => ({
  left: `${box.left - on.left}px`,
  top: `${box.top - on.top}px`,
  width: `${box.width}px`,
  height: `${box.height}px`,
});

const shift = (from: Spot, to: Spot): string =>
  `translate(${from.left - to.left}px, ${from.top - to.top}px)`;

/** `whole`, cut down to `box`. */
const cutTo = (box: Box, whole: Box): string => {
  const top = box.top - whole.top;
  const left = box.left - whole.left;
  const right = whole.width - left - box.width;
  const bottom = whole.height - top - box.height;
  return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
};

const CLEAR = /^rgba\(.*, 0\)$|^transparent$/;

/** The colour behind an element, so the window can cover what it grows over. */
const groundOf = (el: Element | null): string => {
  if (el === null) return "transparent";
  const color = getComputedStyle(el).backgroundColor;
  return CLEAR.test(color) ? groundOf(el.parentElement) : color;
};

/** A copy of what is on screen. Nothing can press it or find it as a card. */
const copyOf = (node: HTMLElement): Copy => {
  const el = node.cloneNode(true) as HTMLElement;
  el.inert = true;
  el.setAttribute("aria-hidden", "true");
  delete el.dataset.choiceCard;
  return { el, at: boxOf(node) };
};

const put = (layer: HTMLElement, copy: Copy): HTMLElement => {
  Object.assign(copy.el.style, {
    position: "absolute",
    margin: "0",
    ...placed(copy.at, boxOf(layer)),
  });
  layer.append(copy.el);
  return copy.el;
};

const run = (
  el: Element,
  frames: Keyframe[] | PropertyIndexedKeyframes,
  done: () => void = () => {},
): void => {
  const animation = el.animate(frames, TIMING);
  animation.finished.then(
    () => {
      done();
      animation.cancel();
    },
    // Cancelled: the next move has already taken over.
    () => {},
  );
};

/** The room of the panel: to the bottom of what shows, or of what it holds. */
const roomOf = (panel: HTMLElement): Box => {
  const { left, top, width, height } = boxOf(panel);
  const shown = panel.parentElement?.clientHeight ?? 0;
  return { left, top, width, height: Math.max(height, shown) };
};

const sheet = (
  layer: HTMLElement,
  name: "veil" | "edge",
  ground: string,
): HTMLElement => {
  const el = document.createElement("div");
  el.className = `sui-choice-stacks__${name}`;
  el.style.background = ground;
  layer.append(el);
  return el;
};

/** Copies of the cards, taken before a stack opens. Null: nothing will move. */
export const copyCards = (cards: Cards): ReadonlyMap<string, Copy> | null =>
  isStill()
    ? null
    : new Map(map((el): [string, Copy] => [idOf(el), copyOf(el)], cards));

/** A copy of the opened panel, taken before it closes. */
export const copyPanel = (panel: HTMLElement | null): Copy | null =>
  isStill() || panel === null ? null : copyOf(panel);

/** The stack `id` grows into `panel`, and the other cards fade. */
export const expand = (
  was: ReadonlyMap<string, Copy> | null,
  id: string,
  layer: HTMLElement,
  panel: HTMLElement,
): void => {
  layer.style.zIndex = "";
  const stack = was?.get(id);
  const inside = panel.firstElementChild;
  if (!was || !stack || !inside) return;
  const whole = roomOf(panel);
  const own = boxOf(panel);
  const on = boxOf(layer);

  for (const [key, copy] of was) {
    if (key === id) continue;
    const el = put(layer, copy);
    run(el, { opacity: [1, 0] }, () => el.remove());
  }
  const edge = sheet(layer, "edge", groundOf(layer));
  run(
    edge,
    [
      { ...placed(stack.at, on) },
      { ...placed(whole, on), borderColor: "transparent" },
    ],
    () => edge.remove(),
  );
  const leaving = put(layer, stack);
  run(leaving, { transform: ["none", shift(whole, stack.at)] });
  run(leaving, { opacity: [1, 0, 0], offset: [0, 0.4, 1] }, () =>
    leaving.remove(),
  );
  run(panel, { clipPath: [cutTo(stack.at, own), cutTo(whole, own)] });
  run(panel, { opacity: [0, 1, 1], offset: [0, 0.4, 1] });
  run(inside, { transform: [shift(stack.at, whole), "none"] });
};

/** The panel shrinks back onto `stack`, and the other cards return.
 *
 *  Nothing may jump as it lands. So the window carries a copy of the stack that
 *  comes down exactly on the real one, and then fades over it. The other cards
 *  never fade themselves: a browser draws text anew when it stops being
 *  see-through, and the text seems to move. A veil over them fades instead. */
export const shrink = (
  was: Copy | null,
  stack: HTMLElement,
  layer: HTMLElement,
): void => {
  layer.style.zIndex = "1";
  const inside = was?.el.firstElementChild;
  if (!was || !inside) return;
  const ground = groundOf(layer);
  const on = boxOf(layer);
  const landing = copyOf(stack);
  const to = landing.at;

  const veil = sheet(layer, "veil", ground);
  run(veil, { opacity: [1, 0] }, () => veil.remove());
  run(stack, { opacity: [0, 0] });
  const edge = sheet(layer, "edge", ground);
  run(edge, [placed(was.at, on), placed(to, on)], () => edge.remove());

  const panel = put(layer, was);
  run(panel, { clipPath: [cutTo(was.at, was.at), cutTo(to, was.at)] }, () =>
    panel.remove(),
  );
  run(panel, { opacity: [1, 1, 0], offset: [0, 0.7, 1] });
  run(inside, { transform: ["none", shift(to, was.at)] });

  const card = put(layer, landing);
  run(card, { opacity: [0, 0, 1, 1], offset: [0, 0.3, 0.8, 1] });
  run(card, { transform: [shift(was.at, to), "none"] }, () => {
    card
      .animate({ opacity: [1, 0] }, { duration: LANDING_MS, fill: "forwards" })
      .finished.then(
        () => card.remove(),
        () => {},
      );
  });
};

/** Where each card is, apart from how far the page is scrolled. */
export const spotsOf = (cards: Cards): ReadonlyMap<string, Spot> =>
  new Map(
    isStill()
      ? []
      : map(
          (el): [string, Spot] => [
            idOf(el),
            { left: el.offsetLeft, top: el.offsetTop },
          ],
          cards,
        ),
  );

/** Each card slides from where it was. */
export const slide = (was: ReadonlyMap<string, Spot>, cards: Cards): void => {
  if (was.size === 0) return;
  for (const el of filter((card) => was.has(idOf(card)), cards)) {
    const from = was.get(idOf(el)) as Spot;
    const to = { left: el.offsetLeft, top: el.offsetTop };
    if (from.left === to.left && from.top === to.top) continue;
    run(el, { transform: [shift(from, to), "none"] });
  }
};

export const cardOf = (
  id: string | null,
  cards: Cards,
): HTMLElement | undefined => find((el) => idOf(el) === id, cards);

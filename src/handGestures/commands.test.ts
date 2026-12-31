import { describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  bind,
  byHand,
  commandFor,
  INITIAL_VIEW,
  loadVocabulary,
  parseVocabulary,
  saveVocabulary,
  STARTER_VOCABULARY,
} from "./commands";
import { createTargets, type Target } from "./targets";

const card = (id: string, left: number, width: number, run = vi.fn()): Target => ({
  id,
  accepts: ["press", "next"],
  rect: () => ({ left, top: 0, width, height: 100 }),
  run,
});

const area = { width: 1000, height: 100 };
const pinch = { type: "pinch", t: 0, x: 0.05, y: 0.5 } as const;

describe("vocabulary", () => {
  it("turns a gesture into the command it is bound to", () => {
    expect(commandFor(STARTER_VOCABULARY, { type: "swipe", t: 0, direction: "left" })).toEqual({
      id: "next",
      direction: "left",
    });
    expect(commandFor(bind(STARTER_VOCABULARY, "pinch", "open"), pinch)).toEqual({ id: "open" });
    expect(commandFor(bind(STARTER_VOCABULARY, "pinch", null), pinch)).toBeNull();
  });

  it("is saved and loaded, unbound gestures included", () => {
    const data = new Map<string, string>();
    const store = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    };
    expect(loadVocabulary(store)).toEqual(STARTER_VOCABULARY);
    const mine = bind(bind(STARTER_VOCABULARY, "fist", null), "two", "pan");
    saveVocabulary(mine, store);
    expect(loadVocabulary(store)).toEqual(mine);
  });

  it("binds a gesture to one hand, over what either hand does", () => {
    const right = { ...pinch, hand: "right" } as const;
    const left = { ...pinch, hand: "left" } as const;
    const mine = bind({ pinch: "press" }, byHand("right", "pinch"), "open");
    expect(commandFor(mine, right)).toEqual({ id: "open" });
    expect(commandFor(mine, left)).toEqual({ id: "press" });
    expect(commandFor(mine, pinch)).toEqual({ id: "press" });
    expect(commandFor(bind(mine, "right-pinch", null), right)).toEqual({ id: "press" });
    // For a gesture that does nothing with one hand, bind only the other.
    expect(commandFor({ "right-pinch": "open" }, left)).toBeNull();
    const swipe = { type: "swipe", t: 0, direction: "left", hand: "left" } as const;
    expect(commandFor({ "left-swipe-left": "pan" }, swipe)).toEqual({ id: "pan", direction: "left" });
    expect(parseVocabulary(JSON.stringify(mine))).toEqual(mine);
  });

  it("drops names it does not know", () => {
    expect(parseVocabulary('{"pinch":"explode","wave":"open","fist":"open"}')).toEqual({
      fist: "open",
    });
    expect(parseVocabulary("not json")).toEqual(STARTER_VOCABULARY);
  });
});

describe("handlers", () => {
  it("stay inside the items and the zoom limits", () => {
    const view = { ...INITIAL_VIEW, count: 2 };
    expect(applyCommand(applyCommand(view, { id: "next" }), { id: "next" }).index).toBe(1);
    expect(applyCommand(view, { id: "back" }).index).toBe(0);
    expect(applyCommand({ ...view, zoom: 4 }, { id: "zoomIn" }).zoom).toBe(4);
  });

  it("closes before it dismisses", () => {
    const open = applyCommand(INITIAL_VIEW, { id: "open" });
    const closed = applyCommand(open, { id: "dismiss" });
    expect([closed.open, closed.dismissed]).toEqual([false, false]);
    expect(applyCommand(closed, { id: "dismiss" }).dismissed).toBe(true);
  });

  it("pans the way of the swipe", () => {
    expect(applyCommand(INITIAL_VIEW, { id: "pan", direction: "up" }).panY).toBe(-1);
  });
});

describe("targets", () => {
  it("sends a pinch to the smallest element under it, and only if it accepts", () => {
    const registry = createTargets();
    const page = card("page", 0, 1000);
    const small = card("small", 0, 100);
    registry.register(page);
    const remove = registry.register(small);
    expect(registry.dispatch(pinch, STARTER_VOCABULARY, area)?.target?.id).toBe("small");
    expect(small.run).toHaveBeenCalledWith({ id: "press" });
    expect(registry.dispatch({ type: "fist", t: 1 }, STARTER_VOCABULARY, area)?.target).toBeNull();
    remove();
    expect(registry.dispatch(pinch, STARTER_VOCABULARY, area)?.target?.id).toBe("page");
  });

  it("sends a gesture to where its own hand pointed", () => {
    const registry = createTargets();
    registry.register({ ...card("a", 0, 100), accepts: ["dismiss"] });
    registry.register({ ...card("b", 500, 100), accepts: ["dismiss"] });
    const send = (e: Parameters<typeof registry.dispatch>[0]) =>
      registry.dispatch(e, STARTER_VOCABULARY, area)?.target?.id;
    send({ type: "point", t: 0, x: 0.55, y: 0.5, hand: "right" });
    // The left hand has not pointed yet, so it acts where the right one did.
    expect(send({ type: "fist", t: 1, hand: "left" })).toBe("b");
    send({ type: "point", t: 2, x: 0.05, y: 0.5, hand: "left" });
    expect(send({ type: "fist", t: 3, hand: "right" })).toBe("b");
    expect(send({ type: "fist", t: 3, hand: "left" })).toBe("a");
  });

  it("sends a swipe with nothing under the cursor to the largest element", () => {
    const registry = createTargets();
    registry.register(card("card", 0, 100));
    registry.register(card("list", 0, 600));
    registry.dispatch({ type: "point", t: 0, x: 0.9, y: 0.5 }, STARTER_VOCABULARY, area);
    const swipe = { type: "swipe", t: 1, direction: "left" } as const;
    expect(registry.dispatch(swipe, STARTER_VOCABULARY, area)?.target?.id).toBe("list");
  });
});

describe("head moves in a vocabulary", () => {
  const nod = { type: "head", t: 0, move: "head down" } as const;

  it("binds and saves like a hand gesture", () => {
    const mine = bind(STARTER_VOCABULARY, "head-down", "next");
    expect(commandFor(mine, nod)).toEqual({ id: "next" });
    expect(parseVocabulary(JSON.stringify(mine))).toEqual(mine);
  });

  it("has no right or left hand", () => {
    expect(parseVocabulary(JSON.stringify({ "right-head-down": "next" }))).toEqual({});
  });
});

import { createRoot } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { flush, installRects, pointer, rectOf } from "../test-utils";
import { createDragScope, type DragItem, edgeScroll } from "./createDragScope";

const ITEM: DragItem = { source: "row", id: "a", label: "A" };
let cleanups: (() => void)[] = [];
afterEach(async () => {
  await flush();
  for (const c of cleanups) c();
  cleanups = [];
});

/** A handle and two 100px zones side by side: list at x 0, board at x 100. */
const setup = () => {
  const el = () => {
    const d = document.body.appendChild(document.createElement("div"));
    cleanups.push(() => d.remove());
    return d;
  };
  const [handle, list, board] = [el(), el(), el()];
  cleanups.push(
    installRects((e) =>
      e === list || e === board
        ? rectOf({ left: e === list ? 0 : 100, top: 0, width: 99, height: 100 })
        : null,
    ),
  );
  const scope = createRoot((dispose) => {
    cleanups.push(dispose);
    return createDragScope();
  });
  const drops = { list: vi.fn(), board: vi.fn() };
  const offList = scope.zone(list, { hit: () => "end", drop: drops.list });
  // The board refuses its top half, the way it refuses a past block.
  scope.zone(board, { hit: (p) => (p.y < 50 ? null : `cell-${p.x}`), drop: drops.board });
  handle.addEventListener("pointerdown", (e) => scope.start(e as PointerEvent, ITEM));
  return { scope, handle, list, board, drops, offList, p: pointer(handle) };
};

describe("createDragScope", () => {
  it("drops on the zone under the pointer with the target that zone gave", () => {
    const { scope, list, board, drops, p } = setup();
    p.down({ clientX: 10, clientY: 10 });
    p.move({ clientX: 50, clientY: 60 });
    expect(scope.item()).toEqual(ITEM);
    expect(scope.targetIn(list)).toBe("end");
    p.move({ clientX: 150, clientY: 60 });
    expect([scope.targetIn(list), scope.targetIn(board)]).toEqual([null, "cell-150"]);
    p.up();
    expect(drops.board).toHaveBeenCalledWith(ITEM, "cell-150");
    expect(drops.list).not.toHaveBeenCalled();
    expect([scope.item(), scope.point(), scope.targetIn(board)]).toEqual([null, null, null]);
  });

  it("drops nothing where a zone refuses, after a cancel, or in a removed zone", () => {
    const { drops, p, offList } = setup();
    p.down({ clientX: 10, clientY: 10 });
    p.move({ clientX: 150, clientY: 20 });
    p.up();
    p.down({ clientX: 10, clientY: 10 });
    p.move({ clientX: 50, clientY: 60 });
    p.cancel();
    p.up();
    offList();
    p.down({ clientX: 10, clientY: 10 });
    p.move({ clientX: 50, clientY: 60 });
    p.up();
    expect(drops.list).not.toHaveBeenCalled();
    expect(drops.board).not.toHaveBeenCalled();
  });

  it("swallows the click that ends a drag, Escape included, and no other", async () => {
    const { handle, p } = setup();
    const clicked = vi.fn();
    handle.addEventListener("click", clicked);
    const gesture = (abort: boolean) => {
      p.down({ clientX: 10, clientY: 10 });
      p.move({ clientX: 50, clientY: 60 });
      if (abort) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    };
    gesture(false);
    p.up();
    handle.click();
    expect(clicked).not.toHaveBeenCalled();
    await flush();
    gesture(true);
    await flush(); // the button is held for a while after Escape
    p.up();
    handle.click();
    expect(clicked).not.toHaveBeenCalled();
    await flush();
    p.down({ clientX: 10, clientY: 10 });
    p.up();
    handle.click();
    expect(clicked).toHaveBeenCalledTimes(1);
  });
});

it("edgeScroll moves the page only near an edge, towards that edge", () => {
  const edges = { top: 100, bottom: 700 };
  expect([100, 147, 148, 400, 652, 653, 900].map((y) => Math.sign(edgeScroll(y, edges)))).toEqual([-1, -1, 0, 0, 0, 1, 1]);
});

it("a panel with one spare pixel hands the edge scroll over to the page behind it", async () => {
  const { handle, p } = setup();
  const panel = document.body.appendChild(document.createElement("div"));
  cleanups.push(() => panel.remove());
  panel.style.overflowY = "auto";
  panel.append(handle);
  const page = document.scrollingElement ?? document.documentElement;
  /** jsdom has no layout, so the two scroll ranges are given by hand. */
  const range = (el: Element, start: number) => {
    let top = start;
    Object.defineProperty(el, "scrollTop", { configurable: true, get: () => top, set: (v: number) => { top = Math.max(0, v); } });
    cleanups.push(() => Reflect.deleteProperty(el, "scrollTop"));
  };
  range(panel, 1);
  range(page, 300);
  cleanups.push(installRects((el) => (el === panel ? rectOf({ left: 0, top: 0, width: 300, height: 700 }) : null)));
  p.down({ clientX: 10, clientY: 400 });
  p.move({ clientX: 10, clientY: 5 });
  await vi.waitFor(() => expect(page.scrollTop).toBeLessThan(300));
  expect(panel.scrollTop).toBe(0);
  p.up();
  const rest = page.scrollTop;
  await new Promise((r) => setTimeout(r, 60));
  expect(page.scrollTop).toBe(rest);
});

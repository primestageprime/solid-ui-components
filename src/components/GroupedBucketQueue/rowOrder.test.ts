import { describe, expect, it } from "vitest";
import { placeInOrder } from "./rowOrder";

const node = (id: string) =>
  Object.assign(document.createElement("div"), { id });
const ids = (parent: Element) => [...parent.children].map((c) => c.id).join("");

describe("placeInOrder", () => {
  const a = node("a");
  const b = node("b");
  const c = node("c");
  const d = node("d");
  const e = node("e");

  it("adds, removes and orders", () => {
    const parent = document.createElement("div");
    placeInOrder(parent, [a, b, c]);
    expect(ids(parent)).toBe("abc");
    placeInOrder(parent, [c, a, d]);
    expect(ids(parent)).toBe("cad");
    placeInOrder(parent, []);
    expect(ids(parent)).toBe("");
  });

  it("never takes out a row that stays, whatever changes around it", () => {
    const parent = document.createElement("div");
    placeInOrder(parent, [a, c, e]);
    const observer = new MutationObserver(() => {});
    observer.observe(parent, { childList: true });
    placeInOrder(parent, [a, b, c, d]);
    const touched = observer
      .takeRecords()
      .flatMap((r) => [...r.addedNodes, ...r.removedNodes]);
    expect(ids(parent)).toBe("abcd");
    expect(touched).toEqual([e, b, d]);
  });
});

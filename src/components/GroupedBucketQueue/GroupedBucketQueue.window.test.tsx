// A long list draws only the rows near the visible part. jsdom has no layout,
// so this file supplies one: a 200px scroller and 20px rows, with each box
// placed by the real order and heights of the elements above it.
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { installRects, rectOf } from "../../test-utils/fakeRects";
import { installFakeSizer, type FakeSizer } from "../../test-utils/fakeSizer";
import { GroupedBucketQueue } from "./GroupedBucketQueue";
import { type Item, headerFor, rowFor, rows } from "./testHelpers";

const ROW = 20;
const VIEW = 200;
const GROUPS = [
  { key: "one", label: "One", bucketKey: "one" },
  { key: "two", label: "Two", bucketKey: "two" },
];
const list = (bucket: string, n: number): Item[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${bucket}-${i}`, bucket }));

let sizer: FakeSizer;
let undo: (() => void)[] = [];

const px = (value: string) => Number.parseFloat(value) || 0;
const marginTop = (el: Element) => px((el as HTMLElement).style.marginTop);
const heightOf = (el: Element): number =>
  el.matches("[data-gbq-key], .grouped-bucket-queue__header")
    ? ROW
    : [...el.children].reduce((sum, c) => sum + outerOf(c), 0);
const outerOf = (el: Element): number =>
  marginTop(el) + heightOf(el) + px((el as HTMLElement).style.marginBottom);
const topIn = (el: Element, root: Element): number => {
  if (el === root) return -root.scrollTop;
  const parent = el.parentElement as Element;
  const above = [...parent.children].slice(0, [...parent.children].indexOf(el));
  return (
    topIn(parent, root) +
    marginTop(el) +
    above.reduce((sum, c) => sum + outerOf(c), 0)
  );
};

beforeEach(() => {
  sizer = installFakeSizer();
  const restoreRects = installRects((el) => {
    const root = el.closest(".grouped-bucket-queue");
    if (!root) return null;
    return rectOf(
      el === root
        ? { left: 0, top: 0, width: 300, height: VIEW }
        : { left: 0, top: topIn(el, root), width: 300, height: heightOf(el) },
    );
  });
  const real = window.getComputedStyle;
  window.getComputedStyle = ((el: Element, pseudo?: string | null) =>
    el.matches("[data-gbq-key]")
      ? { height: `${ROW}px`, overflowY: "visible" }
      : el.matches(".grouped-bucket-queue")
        ? { overflowY: "auto" }
        : real(el, pseudo)) as typeof getComputedStyle;
  undo = [
    restoreRects,
    () => {
      window.getComputedStyle = real;
    },
    () => sizer.restore(),
  ];
});
afterEach(() => {
  for (const f of undo) f();
});

const show = (items: Item[], extra: Record<string, unknown> = {}) => {
  const { container } = render(() => (
    <GroupedBucketQueue<Item>
      groups={GROUPS}
      items={items}
      bucketOf={(i) => i.bucket}
      keyOf={(i) => i.id}
      renderItem={(i) => <button type="button">{i.id}</button>}
      {...extra}
    />
  ));
  const root = container.querySelector(".grouped-bucket-queue") as HTMLElement;
  const scrollTo = (top: number) => {
    root.scrollTop = top;
    fireEvent.scroll(root);
  };
  return {
    container,
    root,
    scrollTo,
    ids: () => rows(container).map((r) => r.dataset.gbqKey),
  };
};
const LONG = [...list("one", 600), ...list("two", 400)];
const FULL = 2 * ROW + 1000 * ROW;

describe("GroupedBucketQueue with a long list", () => {
  it("draws the rows near the view, and keeps the full height at every place", () => {
    const { root, scrollTo, ids } = show(LONG);
    expect(ids().length).toBeLessThan(40);
    expect(ids()).toContain("one-9");
    expect(heightOf(root)).toBe(FULL);
    scrollTo(6000);
    expect(ids().length).toBeLessThan(45);
    // 6000px down is row 299: one header, then 20px rows.
    for (const i of [299, 304, 309]) expect(ids()).toContain(`one-${i}`);
    expect(ids()).not.toContain("one-100");
    expect(heightOf(root)).toBe(FULL);
    scrollTo(FULL - VIEW);
    expect(ids()).toContain("two-399");
    expect(heightOf(root)).toBe(FULL);
  });

  it("keeps a row's element while it stays near the view", () => {
    const { container, scrollTo } = show(LONG);
    scrollTo(6000);
    const row = rowFor(container, "one-305");
    scrollTo(6060);
    expect(rowFor(container, "one-305")).toBe(row);
  });

  it("states each row's place, because the DOM does not hold them all", () => {
    const { container, scrollTo } = show(LONG);
    scrollTo(6000);
    const row = rowFor(container, "one-305");
    expect(row.getAttribute("aria-posinset")).toBe("306");
    expect(row.getAttribute("aria-setsize")).toBe("600");
  });

  it("counts every item in the headers", () => {
    const { container } = show(LONG);
    expect(headerFor(container, "one").textContent).toContain("600");
    expect(headerFor(container, "two").textContent).toContain("400");
  });

  it("collapse draws the rows that move into view, and expand restores them", () => {
    const { container, root, ids } = show(LONG);
    fireEvent.click(headerFor(container, "one"));
    expect(ids()).toContain("two-5");
    expect(heightOf(root)).toBe(2 * ROW + 400 * ROW);
    fireEvent.click(headerFor(container, "one"));
    expect(ids()).toContain("one-5");
    expect(heightOf(root)).toBe(FULL);
  });

  it("End, Home and the arrows go through rows that are not drawn", () => {
    const focused: (string | null)[] = [];
    const { container } = show(LONG, {
      onSelect: () => {},
      onFocusChange: (k: string | null) => focused.push(k),
    });
    const press = (key: string) =>
      fireEvent.keyDown(document.activeElement as Element, { key });
    rowFor(container, "one-0").focus();
    press("End");
    expect(document.activeElement).toBe(rowFor(container, "two-399"));
    press("ArrowUp");
    expect(document.activeElement).toBe(rowFor(container, "two-398"));
    press("Home");
    expect(document.activeElement).toBe(rowFor(container, "one-0"));
    expect(focused).toEqual(["two-399", "two-398", "one-0"]);
  });

  it("arrows past the edge of the drawn rows, from one group to the next", () => {
    const { container } = show([...list("one", 50), ...list("two", 60)], {
      onSelect: () => {},
    });
    rowFor(container, "one-0").focus();
    for (let i = 0; i < 52; i += 1)
      fireEvent.keyDown(document.activeElement as Element, {
        key: "ArrowDown",
      });
    expect((document.activeElement as HTMLElement).dataset.gbqKey).toBe(
      "two-2",
    );
  });

  it("a scroll does not drop focus, on a row or on a control in it", () => {
    const { container, scrollTo } = show(LONG);
    const button = rowFor(container, "one-3").querySelector(
      "button",
    ) as HTMLElement;
    button.focus();
    scrollTo(9000);
    expect(document.activeElement).toBe(button);
  });

  it("keeps the selected row as the tab stop when it is far from the view", () => {
    const { container } = show(LONG, {
      onSelect: () => {},
      selectedKey: "two-200",
    });
    const stops = container.querySelectorAll('[data-gbq-key][tabindex="0"]');
    expect([...stops].map((r) => (r as HTMLElement).dataset.gbqKey)).toEqual([
      "two-200",
    ]);
    expect(stops[0]?.getAttribute("aria-selected")).toBe("true");
  });

  it("scrollToKey reaches a row that was not drawn", async () => {
    const seen: (string | undefined)[] = [];
    const proto = Element.prototype as { scrollIntoView?: unknown };
    const before = proto.scrollIntoView;
    proto.scrollIntoView = function (this: HTMLElement) {
      seen.push(this.dataset.gbqKey);
    };
    const [key, setKey] = createSignal<string>();
    render(() => (
      <GroupedBucketQueue<Item>
        groups={GROUPS}
        items={LONG}
        bucketOf={(i) => i.bucket}
        keyOf={(i) => i.id}
        renderItem={(i) => i.id}
        scrollToKey={key()}
      />
    ));
    setKey("two-300");
    await new Promise((r) => requestAnimationFrame(r));
    proto.scrollIntoView = before;
    expect(seen).toEqual(["two-300"]);
  });

  it("a list of 100 rows draws them all, with no gap and no stated place", () => {
    const { container, ids } = show(list("one", 100));
    expect(ids()).toHaveLength(100);
    expect(container.querySelector("[data-gbq-key][style]")).toBeNull();
    expect(container.querySelector("[aria-setsize]")).toBeNull();
  });
});

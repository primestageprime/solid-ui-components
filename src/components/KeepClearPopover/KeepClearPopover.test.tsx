import { render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createKeepClearPopover, KeepClearPopover } from "./KeepClearPopover";
import type { KeepClearRect } from "./placement";

// jsdom lays nothing out, so the boxes are stated: a 600 x 300 host at 100,
// 200 on a 1000 px tall screen, and a 190 x 100 card.
beforeEach(() => {
  vi.stubGlobal("innerHeight", 1000);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(190);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const hostOf = (): HTMLElement => {
  const host = document.createElement("div");
  vi.spyOn(host, "getBoundingClientRect").mockReturnValue(
    new DOMRect(100, 200, 600, 300),
  );
  return host;
};
const cardOf = (root: Element): HTMLElement => {
  const card = root.querySelector<HTMLElement>('[role="tooltip"]');
  if (card === null) throw new Error("no card");
  return card;
};

describe("KeepClearPopover", () => {
  it("stands beside the anchor, on the screen's pixels", () => {
    const host = hostOf();
    const { container } = render(() => (
      <KeepClearPopover
        host={host}
        anchor={{ x: 300, clientY: 350 }}
        keepClear={[]}
        onClose={() => undefined}
      >
        content
      </KeepClearPopover>
    ));
    const card = cardOf(container);
    expect(card.textContent).toBe("content");
    expect([card.style.left, card.style.top]).toEqual(["414px", "300px"]);
    expect(card.hasAttribute("data-placed")).toBe(true);
    expect(card.hasAttribute("data-outside")).toBe(false);
  });

  it("moves when what it must keep clear moves, and says when it stands outside the chart", () => {
    const host = hostOf();
    const [keepClear, setKeepClear] = createSignal<readonly KeepClearRect[]>(
      [],
    );
    const { container } = render(() => (
      <KeepClearPopover
        host={host}
        anchor={{ x: 300, clientY: 350 }}
        keepClear={keepClear()}
        onClose={() => undefined}
      >
        content
      </KeepClearPopover>
    ));
    setKeepClear([{ x: 310, y: 0, w: 290, h: 300 }]);
    expect(cardOf(container).style.left).toBe("196px");
    setKeepClear([{ x: 0, y: 0, w: 600, h: 300 }]);
    expect(cardOf(container).style.top).toBe("94px");
    expect(cardOf(container).hasAttribute("data-outside")).toBe(true);
  });

  it("stays hidden with no chart to stand on", () => {
    const { container } = render(() => (
      <KeepClearPopover
        host={undefined}
        anchor={{ x: 0, clientY: 0 }}
        keepClear={[]}
        onClose={() => undefined}
      >
        content
      </KeepClearPopover>
    ));
    expect(cardOf(container).hasAttribute("data-placed")).toBe(false);
  });

  it("asks to close when the page scrolls, and stops listening once it is gone", () => {
    const Card = createKeepClearPopover({});
    const onClose = vi.fn();
    const { unmount } = render(() => (
      <Card
        host={hostOf()}
        anchor={{ x: 300, clientY: 350 }}
        keepClear={[]}
        onClose={onClose}
      >
        content
      </Card>
    ));
    window.dispatchEvent(new Event("scroll"));
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    window.dispatchEvent(new Event("scroll"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

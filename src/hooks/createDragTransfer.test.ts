import { createRoot } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDragTransfer } from "./createDragTransfer";

const event = (over: Partial<DragEvent> = {}): DragEvent =>
  ({
    stopPropagation: vi.fn(),
    preventDefault: vi.fn(),
    dataTransfer: { setData: vi.fn() },
    relatedTarget: null,
    currentTarget: null,
    ...over,
  }) as unknown as DragEvent;

const setup = () =>
  createRoot((dispose) => {
    const drag = createDragTransfer<string>();
    const onDrop = vi.fn();
    return {
      dispose,
      drag,
      onDrop,
      source: drag.source("bolt", "Bolt"),
      takes: drag.target({ takes: (l) => l === "bolt", onDrop }),
      refuses: drag.target({ takes: () => false, onDrop }),
    };
  });

describe("createDragTransfer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("puts the load in the air one task after dragstart", () => {
    const t = setup();
    const e = event();
    t.source.onDragStart(e);
    expect(e.dataTransfer?.setData).toHaveBeenCalledWith("text/plain", "Bolt");
    expect(t.drag.load()).toBeNull();
    vi.runAllTimers();
    expect(t.drag.load()).toBe("bolt");
    expect([t.takes.state(), t.refuses.state()]).toEqual(["ready", "refuses"]);
    t.source.onDragEnd(event());
    expect([t.takes.state(), t.refuses.state()]).toEqual(["idle", "idle"]);
    t.dispose();
  });

  it("takes a drop, and then nothing is in the air", () => {
    const t = setup();
    t.source.onDragStart(event());
    vi.runAllTimers();
    const over = event();
    t.takes.onDragOver(over);
    expect(over.preventDefault).toHaveBeenCalled();
    expect(t.takes.state()).toBe("over");
    t.takes.onDrop(event());
    expect(t.onDrop.mock.calls).toEqual([["bolt"]]);
    expect(t.drag.load()).toBeNull();
    t.dispose();
  });

  it("refuses a drop that it doesn't take", () => {
    const t = setup();
    t.source.onDragStart(event());
    vi.runAllTimers();
    const over = event();
    t.refuses.onDragOver(over);
    t.refuses.onDrop(event());
    expect(over.preventDefault).not.toHaveBeenCalled();
    expect(t.onDrop).not.toHaveBeenCalled();
    t.dispose();
  });

  it("stays over while the pointer moves between the target's own children", () => {
    const t = setup();
    const box = document.createElement("div");
    const child = box.appendChild(document.createElement("span"));
    t.source.onDragStart(event());
    vi.runAllTimers();
    t.takes.onDragOver(event());
    t.takes.onDragLeave(event({ currentTarget: box, relatedTarget: child }));
    expect(t.takes.state()).toBe("over");
    t.takes.onDragLeave(event({ currentTarget: box, relatedTarget: document.body }));
    expect(t.takes.state()).toBe("ready");
    t.dispose();
  });

  it("starts nothing when the drag ends at once", () => {
    const t = setup();
    t.source.onDragStart(event());
    t.source.onDragEnd(event());
    vi.runAllTimers();
    expect(t.drag.load()).toBeNull();
    t.dispose();
  });
});

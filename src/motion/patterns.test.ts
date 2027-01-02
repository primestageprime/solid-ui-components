import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { derive, queue, reformat } from "./patterns";
import { setMotionTheme, setMotionUser } from "./preference";
import { letterStarts, typedCount, typeIn } from "./typing";

// The DOM edge of the patterns. How they look is checked in a browser.

const ranges = new Set<Range>();
class FakeHighlight {
  add = (r: Range) => ranges.add(r);
  delete = (r: Range) => ranges.delete(r);
}
const hidden = () => [...ranges].map((r) => r.toString()).join("|");

const add = (id: string, text = "") => {
  const el = document.createElement("p");
  el.id = id;
  el.textContent = text;
  document.body.append(el);
  return el;
};

beforeEach(() => {
  localStorage.clear();
  setMotionUser("");
  ranges.clear();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  vi.stubGlobal("Highlight", FakeHighlight);
  vi.stubGlobal("CSS", { highlights: new Map() });
});
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("typedCount", () => {
  it.each([
    [0, 10, 0],
    [66, 10, 3],
    [9000, 10, 10],
    // 1000 letters in at most 4 s: 4 ms each, not 22.
    [400, 1000, 100],
  ])("after %i ms of %i letters: %i", (ms, total, typed) => {
    expect(typedCount(ms, total, 22, 4000)).toBe(typed);
  });

  it("counts a letter as a reader does", () => {
    expect(letterStarts("a👩‍👩‍👧é")).toEqual([0, 1, 9]);
  });
});

describe("typeIn", () => {
  it("keeps all the text in the page and uncovers it letter by letter", async () => {
    const el = add("t", "abcdef");
    const done = typeIn("t");
    await vi.advanceTimersByTimeAsync(0);
    expect(hidden()).toBe("abcdef");
    await vi.advanceTimersByTimeAsync(50);
    expect(hidden()).toBe("cdef");
    expect(el.textContent).toBe("abcdef");
    await vi.advanceTimersByTimeAsync(500);
    await done;
    expect(hidden()).toBe("");
  });

  it("types the subjects one after another", async () => {
    add("a", "ab").className = "line";
    add("b", "cd").className = "line";
    void typeIn(".line");
    await vi.advanceTimersByTimeAsync(0);
    expect(ranges.size).toBe(2);
    await vi.advanceTimersByTimeAsync(50);
    expect(hidden()).toBe("cd");
  });

  it("starts over, not twice, when the same text is typed again", async () => {
    add("t", "abcdef");
    const first = typeIn("t");
    await vi.advanceTimersByTimeAsync(0);
    void typeIn("t");
    await first;
    await vi.advanceTimersByTimeAsync(0);
    expect(ranges.size).toBe(1);
  });

  it("pops in when motion is off", async () => {
    setMotionTheme("off");
    add("t", "abc");
    await typeIn("t");
    expect(ranges.size).toBe(0);
  });

  it("pops in where the browser cannot highlight", async () => {
    vi.stubGlobal("CSS", {});
    add("t", "abc");
    await typeIn("t");
    expect(ranges.size).toBe(0);
  });

  it("reformat makes the change, then types it", async () => {
    const el = add("t", "um so the pump");
    void reformat("t", () => {
      el.textContent = "Pump";
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(hidden()).toBe("Pump");
  });
});

describe("derive", () => {
  it("tints source and new piece while building, then fades both", async () => {
    const played: [string, number][] = [];
    Object.assign(Element.prototype, {
      animate(this: Element, _: Keyframe[], options: KeyframeAnimationOptions) {
        played.push([this.id, options.duration as number]);
        return { finished: Promise.resolve(), cancel: () => {} };
      },
    });
    add("line");
    await derive(
      "line",
      "node",
      () => add("node"),
      async (_, change) => change(),
    );
    expect(played).toEqual([
      ["line", 180],
      ["node", 180],
      ["line", 500],
      ["node", 500],
    ]);
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("makes the change with motion off", async () => {
    setMotionTheme("off");
    const change = vi.fn();
    await derive("none", "none", change, async (_, c) => c());
    expect(change).toHaveBeenCalledTimes(1);
  });
});

describe("queue", () => {
  it("plays one beat at a time, also after a failed one", async () => {
    const log: string[] = [];
    let end = () => {};
    const add = queue();
    void add(
      () =>
        new Promise<void>((done) => {
          log.push("a");
          end = done;
        }),
    );
    const failed = add(async () => {
      throw new Error("no");
    });
    const last = add(async () => {
      log.push("c");
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(log).toEqual(["a"]);
    end();
    await expect(failed).rejects.toThrow("no");
    await last;
    expect(log).toEqual(["a", "c"]);
  });
});

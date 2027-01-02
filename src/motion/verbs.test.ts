import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installRects, rectOf } from "../test-utils";
import { setMotionTheme, setMotionUser } from "./preference";
import * as motion from "./verbs";

// The DOM edge. Geometry: each element sits where its data-box says, so a test
// "resizes" by changing the attribute. Real motion is checked in a browser.

interface Played {
  id: string;
  frames: Keyframe[];
  options: KeyframeAnimationOptions;
  finish: () => void;
  cancel: ReturnType<typeof vi.fn>;
}

let played: Played[];
let uninstall: () => void;

const fakeAnimate = function (
  this: Element,
  frames: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  let finish = () => {};
  let fail = (_: unknown) => {};
  const finished = new Promise<void>((ok, no) => {
    finish = ok;
    fail = no;
  });
  finished.catch(() => {});
  const cancel = vi.fn(() => fail(new DOMException("", "AbortError")));
  played.push({ id: this.id, frames, options, finish, cancel });
  return { finished, cancel };
};

const add = (id: string, at: string, cls = "item") => {
  const el = document.createElement("div");
  el.id = id;
  el.className = cls;
  el.dataset.box = at;
  document.body.append(el);
  return el;
};
const byId = (id: string) => document.getElementById(id) as HTMLElement;
const tick = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

beforeEach(() => {
  played = [];
  localStorage.clear();
  setMotionUser("");
  Object.assign(Element.prototype, { animate: fakeAnimate });
  uninstall = installRects((el) => {
    const at = (el as HTMLElement).dataset?.box;
    if (!at) return null;
    const [left, top, width, height] = at.split(" ").map(Number);
    return rectOf({ left, top, width, height });
  });
});
afterEach(() => {
  uninstall();
  Reflect.deleteProperty(Element.prototype, "animate");
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("targets", () => {
  it("takes an id, an awkward id, a class, an element and a list", async () => {
    const a = add("7:a", "0 0 10 10");
    add("b", "0 10 10 10");
    add("c", "0 20 10 10", "other");
    void motion.create("7:a");
    void motion.create("#b");
    void motion.create(".item");
    void motion.create([a, ".item", "c"]);
    await tick();
    expect(played.map((p) => p.id)).toEqual([
      "7:a", "b", "7:a", "b", "7:a", "b", "c",
    ]);
  });

  it("warns about a name that matches nothing, and still makes the change", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const change = vi.fn();
    await motion.delete("typo", [], change);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("motion.delete"), "typo");
    expect(change).toHaveBeenCalledTimes(1);
  });
});

describe("live measurement", () => {
  it("emerge reads the container's edge each time it is called", async () => {
    add("box", "0 0 200 60");
    add("kid", "220 0 100 40");
    void motion.emerge("box", "kid");
    await tick();
    byId("box").dataset.box = "0 0 500 60";
    byId("kid").dataset.box = "560 0 100 40";
    void motion.emerge("box", "kid");
    await tick();
    expect(
      played.filter((p) => p.id === "kid").map((p) => p.frames[0].translate),
    ).toEqual(["-120px 0px", "-160px 0px"]);
  });

  it("sort follows an id onto a rebuilt element", async () => {
    add("row", "0 0 100 40");
    void motion.sort("row", () => {
      byId("row").remove();
      add("row", "0 80 100 40");
    });
    await tick();
    expect(played[0].frames[0].translate).toBe("0px -80px");
  });

  it("insert parts the siblings and slides the new one from its source", async () => {
    add("source", "200 0 100 40", "source");
    add("a", "0 0 100 40");
    void motion.insert("new", "source", ".item", () => {
      byId("a").dataset.box = "0 40 100 40";
      add("new", "0 0 100 40");
    });
    await tick();
    expect(played.map((p) => [p.id, p.frames[0].translate])).toEqual([
      ["a", "0px -40px"],
      ["new", "200px 0px"],
    ]);
  });

  it("emerge leaves a container that holds its children unmasked", async () => {
    add("box", "0 0 200 60");
    byId("box").append(add("kid", "220 0 100 40"));
    void motion.emerge("box", "kid");
    await tick();
    expect(played.map((p) => p.id)).toEqual(["kid"]);
  });

  it("waits for a change that is a promise", async () => {
    let mount = () => {};
    void motion.create("late", () =>
      new Promise<void>((done) => {
        mount = () => { add("late", "0 0 10 10"); done(); };
      }));
    await tick();
    expect(played).toEqual([]);
    mount();
    await tick();
    expect(played.map((p) => p.id)).toEqual(["late"]);
  });
});

describe("the change always happens, once", () => {
  const setUp = () => {
    add("a", "0 0 100 40");
    add("b", "0 40 100 40");
    return vi.fn(() => {
      byId("a").remove();
      byId("b").dataset.box = "0 0 100 40";
    });
  };

  it("delete animates, then changes, then closes the gap", async () => {
    const change = setUp();
    const done = motion.delete("a", ".item", change);
    await tick();
    expect(change).not.toHaveBeenCalled();
    expect(played[0].options.fill).toBe("both");
    played[0].finish();
    await tick();
    expect(change).toHaveBeenCalledTimes(1);
    expect(played[0].cancel).toHaveBeenCalled();
    expect(played[1].id).toBe("b");
    expect(played[1].frames[0].translate).toBe("0px 40px");
    played[1].finish();
    await done;
  });

  it("when motion is off: at once", () => {
    const change = setUp();
    setMotionTheme("off");
    void motion.remove("a", "b", ".item", change);
    expect(change).toHaveBeenCalledTimes(1);
    expect(played).toEqual([]);
  });

  it("with no Web Animations", async () => {
    const change = setUp();
    Reflect.deleteProperty(Element.prototype, "animate");
    await motion.delete("a", ".item", change);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it("in a hidden tab", async () => {
    const change = setUp();
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    await motion.delete("a", ".item", change);
    expect(change).toHaveBeenCalledTimes(1);
    expect(played).toEqual([]);
  });

  it("when the animation never reports its end", async () => {
    vi.useFakeTimers();
    const change = setUp();
    void motion.delete("a", ".item", change);
    await vi.advanceTimersByTimeAsync(1000);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it("when another verb interrupts", async () => {
    const change = setUp();
    void motion.delete("a", ".item", change);
    void motion.edit("a");
    await tick();
    expect(change).toHaveBeenCalledTimes(1);
  });

  it("and lets go of the element when the change fails", async () => {
    setUp();
    const done = motion.delete("a", [], () => {
      throw new Error("refused");
    });
    await tick();
    played[0].finish();
    await expect(done).rejects.toThrow("refused");
    expect(played[0].cancel).toHaveBeenCalled();
  });
});

describe("combinators", () => {
  it("sequence waits for each beat; together does not", async () => {
    add("a", "0 0 10 10");
    add("b", "0 0 10 10");
    void motion.sequence(() => motion.create("a"), () => motion.create("b"));
    await tick();
    expect(played.map((p) => p.id)).toEqual(["a"]);
    played[0].finish();
    await tick();
    expect(played.map((p) => p.id)).toEqual(["a", "b"]);
    void motion.together(() => motion.edit("a"), () => motion.edit("b"));
    await tick();
    expect(played.length).toBe(4);
  });
});

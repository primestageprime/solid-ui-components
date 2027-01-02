import { createRoot } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  activeMotionTheme,
  motionTheme,
  setMotionTheme,
  setMotionUser,
} from "./preference";
import { effectiveMotionTheme, MOTION_THEMES } from "./themes";

beforeEach(() => {
  localStorage.clear();
  setMotionUser("");
});
afterEach(() => vi.unstubAllGlobals());

const reduceMotion = () =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
  }));

describe("effectiveMotionTheme", () => {
  it("is the choice, until reduced motion asks for none", () => {
    expect(effectiveMotionTheme("whimsical", false)).toBe("whimsical");
    expect(effectiveMotionTheme("whimsical", true)).toBe("off");
    expect(effectiveMotionTheme("off", false)).toBe("off");
  });
});

describe("the preference", () => {
  it("is subtle until someone picks", () => {
    expect(motionTheme()).toBe("subtle");
  });

  it("belongs to the user who picked it", () => {
    setMotionUser("ana");
    setMotionTheme("whimsical");
    setMotionUser("ben");
    expect(motionTheme()).toBe("subtle");
    setMotionTheme("off");
    setMotionUser("ana");
    expect(motionTheme()).toBe("whimsical");
  });

  it("ignores a stored value that is not a theme", () => {
    localStorage.setItem("sui.motion-theme.cy", "toString");
    setMotionUser("cy");
    expect(motionTheme()).toBe("subtle");
  });

  it("holds for the visit when storage refuses", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
    });
    setMotionTheme("whimsical");
    expect(motionTheme()).toBe("whimsical");
  });

  it("plays nothing under reduced motion, and keeps the choice", () => {
    createRoot((dispose) => {
      setMotionTheme("whimsical");
      expect(activeMotionTheme()).toBe(MOTION_THEMES.whimsical);
      reduceMotion();
      expect(activeMotionTheme()).toBe(MOTION_THEMES.off);
      expect(motionTheme()).toBe("whimsical");
      dispose();
    });
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import type { HandDetector } from "./camera";
import { hand, type Shape } from "./hands.test.fixtures";
import { createGestureMode, type GestureFrame } from "./mode";
import type { HandSide, SeenHand } from "./types";

/** A camera whose frames a test draws by hand: one call of `show` is one frame. */
function fake() {
  const track = { stop: vi.fn() };
  Object.defineProperty(navigator, "mediaDevices", {
    value: { getUserMedia: async () => ({ getTracks: () => [track] }) },
    configurable: true,
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const video = document.createElement("video");
  let time = 0;
  Object.defineProperties(video, {
    videoWidth: { get: () => 640 },
    videoHeight: { get: () => 480 },
    currentTime: { get: () => time },
  });
  let now = 1000;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  let next: FrameRequestCallback | null = null;
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => {
    next = f;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  let hands: SeenHand[] = [];
  const detector: HandDetector = {
    detect: () => hands[0]?.landmarks ?? null,
    hands: () => hands,
    close: vi.fn(),
  };
  /** Holds up `seen` for `ms`, a frame every 33 ms. */
  const show = (seen: SeenHand[], ms: number) => {
    hands = seen;
    for (let spent = 0; spent < ms; spent += 33) {
      now += 33;
      time += 1;
      const tick = next;
      next = null;
      tick?.(now);
    }
  };
  return { video, track, show, loadDetector: async () => detector };
}

/** An upright right hand on the user's right. */
const right = (shape: Shape): SeenHand => ({
  side: "right",
  landmarks: hand(shape, { x: 0.75, y: 0.5 }).map(({ x, y }) => ({ x: 1 - x, y })),
});

/** A face the test turns: `turn` is degrees to the user's right. */
function faceModel() {
  const face = { turn: 0, fail: false, close: vi.fn() };
  const loadFaceDetector = async () => ({
    detect: () => {
      if (face.fail) throw new Error("face model broke");
      return { turn: face.turn, tilt: 0, nod: 0, x: 0.5, y: 0.5, size: 0.2 };
    },
    close: face.close,
  });
  return { face, loadFaceDetector };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("createGestureMode", () => {
  it("is closed until opened, and releases the camera on close", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    expect(mode.status).toBe("off");
    await mode.open();
    expect(mode.isOpen).toBe(true);
    mode.close();
    expect(mode.isOpen).toBe(false);
    expect(camera.track.stop).toHaveBeenCalled();
  });

  it("runs the bound action once while the gesture is held, until unbound", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    const stop = vi.fn();
    const off = mode.bind({ "right fist": stop });
    await mode.open();
    camera.show([right("fist")], 800);
    expect(stop).toHaveBeenCalledTimes(1);
    off();
    camera.show([], 2000);
    camera.show([right("fist")], 800);
    expect(stop).toHaveBeenCalledTimes(1);
    mode.close();
  });

  it("lets the newest binding of a gesture win", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    const [older, newer] = [vi.fn(), vi.fn()];
    mode.bind({ "right fist": older });
    mode.bind({ "right fist": newer });
    await mode.open();
    camera.show([right("fist")], 800);
    expect([older.mock.calls.length, newer.mock.calls.length]).toEqual([0, 1]);
    mode.close();
  });

  it("tells watchers each frame, and clears them on close", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    const seen = vi.fn();
    mode.watch(seen);
    await mode.open();
    camera.show([right("fist")], 800);
    expect(seen.mock.lastCall?.[0].lit).toEqual(["right fist"]);
    expect(seen.mock.lastCall?.[0].joints).toHaveLength(21);
    mode.close();
    expect(seen.mock.lastCall?.[0]).toEqual({ lit: [], span: null, joints: [], events: [] });
  });

  it("forgets a waiting gesture on close", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    const palm = vi.fn();
    mode.bind({ "right palm": palm, "picture frame": () => {} });
    await mode.open();
    camera.show([right("open")], 500);
    mode.close();
    await mode.open();
    camera.show([], 3000);
    expect(palm).not.toHaveBeenCalled();
    mode.close();
  });

  it("ignores hands outside the zone", async () => {
    const camera = fake();
    const mode = createGestureMode({ ...camera, zone: { x: 0, y: 0, width: 0.5, height: 1 } });
    const stop = vi.fn();
    mode.bind({ "right fist": stop });
    await mode.open();
    camera.show([right("fist")], 800);
    expect(stop).not.toHaveBeenCalled();
    mode.close();
  });

  it("runs no action once a watcher has closed the mode on that frame", async () => {
    const camera = fake();
    const mode = createGestureMode(camera);
    const stop = vi.fn();
    mode.bind({ "right fist": stop });
    mode.watch(({ events }) => {
      if (events.length) mode.close();
    });
    await mode.open();
    camera.show([right("fist")], 800);
    expect(mode.isOpen).toBe(false);
    expect(stop).not.toHaveBeenCalled();
  });
});

describe("right and left in the gesture mode", () => {
  const up = (x: number, side: HandSide): SeenHand => ({
    side,
    landmarks:
      side === "left"
        ? hand("open", { x: 1 - x, y: 0.5 })
        : hand("open", { x, y: 0.5 }).map((p) => ({ x: 1 - p.x, y: p.y })),
  });

  it("are set by the pose, which runs nothing, and are marked from then on", async () => {
    const camera = fake();
    const mode = createGestureMode({ video: camera.video, loadDetector: camera.loadDetector });
    const ran = vi.fn();
    mode.bind({ "left palm + right palm": ran, "right palm": ran });
    let marked: string[] = [];
    let calibrated: boolean | undefined;
    mode.watch((frame) => {
      marked = (frame.marks ?? []).map((m) => m.side).sort();
      calibrated = frame.identity?.calibrated;
    });
    await mode.open();
    camera.show([up(0.25, "left"), up(0.75, "right")], 3000);
    expect(calibrated).toBe(true);
    expect(marked).toEqual(["left", "right"]);
    expect(ran).not.toHaveBeenCalled();

    mode.recalibrate();
    camera.show([], 100);
    expect(calibrated).toBe(false);
    expect(marked).toEqual([]);
    mode.close();
    expect(calibrated).toBeUndefined();
  });
});

describe("createGestureMode with the head", () => {
  it("runs a head move's action and lights it, beside the hands", async () => {
    const camera = fake();
    const { face, loadFaceDetector } = faceModel();
    const mode = createGestureMode({ ...camera, head: true, loadFaceDetector });
    const left = vi.fn();
    const fist = vi.fn();
    const frames: GestureFrame[] = [];
    mode.bind({ "head turn left": left, "right fist": fist });
    mode.watch((frame) => frames.push(frame));
    await mode.open();
    camera.show([right("fist")], 1000);
    face.turn = -30;
    camera.show([right("fist")], 600);
    expect(left).toHaveBeenCalledTimes(1);
    expect(fist).toHaveBeenCalledTimes(1);
    expect(frames.at(-1)?.lit).toEqual(["right fist", "head turn left"]);
    expect(frames.at(-1)?.head?.turn).toBeCloseTo(-30);
    const ids = frames.flatMap((f) => f.events.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
    mode.close();
    expect(face.close).toHaveBeenCalled();
  });

  it("reads the face on every second frame, telling each move once", async () => {
    const camera = fake();
    const { face, loadFaceDetector } = faceModel();
    const detect = vi.fn(async () => {});
    let reads = 0;
    const counted = async () => {
      const model = await loadFaceDetector();
      const detect = () => {
        reads += 1;
        return model.detect();
      };
      return { ...model, detect };
    };
    const mode = createGestureMode({ ...camera, head: true, loadFaceDetector: counted });
    const down = vi.fn(detect);
    mode.bind({ "head turn right": down });
    await mode.open();
    camera.show([], 990);
    expect(reads).toBeGreaterThanOrEqual(15);
    expect(reads).toBeLessThanOrEqual(16);
    face.turn = 30;
    camera.show([], 990);
    expect(down).toHaveBeenCalledTimes(1);
    mode.close();
  });

  it("keeps the hands going when the face model fails", async () => {
    const camera = fake();
    const { face, loadFaceDetector } = faceModel();
    const onHeadError = vi.fn();
    const mode = createGestureMode({ ...camera, head: true, loadFaceDetector, onHeadError });
    const fist = vi.fn();
    mode.bind({ "right fist": fist });
    await mode.open();
    face.fail = true;
    camera.show([right("fist")], 800);
    expect(onHeadError).toHaveBeenCalledTimes(1);
    expect(mode.status).toBe("on");
    expect(fist).toHaveBeenCalledTimes(1);
    mode.close();
  });

  it("keeps the hands going when the face model cannot load", async () => {
    const camera = fake();
    const onHeadError = vi.fn();
    const loadFaceDetector = async () => Promise.reject(new Error("404"));
    const mode = createGestureMode({ ...camera, head: true, loadFaceDetector, onHeadError });
    await mode.open();
    expect(mode.status).toBe("on");
    expect(onHeadError).toHaveBeenCalledWith(expect.stringContaining("404"));
    mode.close();
  });
});

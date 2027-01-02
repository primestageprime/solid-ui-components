import { afterEach, describe, expect, it, vi } from "vitest";
import { createHandGestures, type HandDetector } from "./camera";
import { play, type Scene } from "./hands.test.fixtures";
import type { GestureEvent, SeenHand } from "./types";

const track = () => ({ stop: vi.fn() });

function fakeCamera(getUserMedia: () => Promise<unknown>) {
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
}

const detector = (): HandDetector => ({ detect: () => null, close: vi.fn() });

afterEach(() => vi.restoreAllMocks());

describe("createHandGestures", () => {
  it("is off until started", () => {
    const getUserMedia = vi.fn();
    fakeCamera(getUserMedia);
    expect(createHandGestures({ onEvent: () => {} }).status).toBe("off");
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("releases the camera on stop", async () => {
    const t = track();
    fakeCamera(async () => ({ getTracks: () => [t] }));
    const d = detector();
    const hands = createHandGestures({ onEvent: () => {}, loadDetector: async () => d });
    await hands.start();
    expect(hands.status).toBe("on");
    hands.stop();
    expect(t.stop).toHaveBeenCalled();
    expect(d.close).toHaveBeenCalled();
    expect(hands.status).toBe("off");
  });

  it("releases the camera when stopped while the model is still loading", async () => {
    const t = track();
    fakeCamera(async () => ({ getTracks: () => [t] }));
    const d = detector();
    let loaded = (_: HandDetector) => {};
    const loadDetector = () => new Promise<HandDetector>((resolve) => (loaded = resolve));
    const hands = createHandGestures({ onEvent: () => {}, loadDetector });
    const starting = hands.start();
    await vi.waitFor(() => expect(HTMLMediaElement.prototype.play).toHaveBeenCalled());
    await Promise.resolve();
    hands.stop();
    expect(t.stop).toHaveBeenCalled();
    loaded(d);
    await starting;
    expect(d.close).toHaveBeenCalled();
    expect(hands.status).toBe("off");
  });

  it("keeps the new session when an old start finishes late", async () => {
    fakeCamera(async () => ({ getTracks: () => [track()] }));
    const video = document.createElement("video");
    const loads: ((d: HandDetector) => void)[] = [];
    const loadDetector = () => new Promise<HandDetector>((resolve) => loads.push(resolve));
    const hands = createHandGestures({ onEvent: () => {}, video, loadDetector });
    const first = hands.start();
    await vi.waitFor(() => expect(loads).toHaveLength(1));
    hands.stop();
    const second = hands.start();
    await vi.waitFor(() => expect(loads).toHaveLength(2));
    loads[1](detector());
    await second;
    const stream = video.srcObject;
    loads[0](detector());
    await first;
    expect(video.srcObject).toBe(stream);
    expect(stream).not.toBeNull();
    hands.stop();
  });

  it("with two hands, sets them from the pose, then says whose gesture it is", async () => {
    fakeCamera(async () => ({ getTracks: () => [track()] }));
    const pose: Scene = () => ({ right: { shape: "open", x: 0.25 }, left: { shape: "open", x: 0.75 } });
    const pinch: Scene = () => ({ right: { shape: "pinch", x: 0.25 }, left: { shape: "point", x: 0.75 } });
    const frames = [...play(pose, 0, 1000), ...play(pinch, 1023, 600)];
    let now = 0;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    let tick = () => {};
    vi.stubGlobal("requestAnimationFrame", (next: () => void) => {
      tick = next;
      return 1;
    });
    const video = document.createElement("video");
    Object.defineProperties(video, {
      currentTime: { get: () => now },
      videoWidth: { value: 640 },
      videoHeight: { value: 480 },
    });
    const events: GestureEvent[] = [];
    const calibrated: boolean[] = [];
    let found: readonly SeenHand[] = [];
    const hands = createHandGestures({
      video,
      maxHands: 2,
      onEvent: (e) => events.push(e),
      onFrame: (_, frame) => calibrated.push(frame.identity?.calibrated ?? false),
      loadDetector: async () => ({
        detect: () => {
          found = frames.shift()?.hands ?? [];
          return found[0]?.landmarks ?? null;
        },
        hands: () => found,
        close: () => {},
      }),
    });
    await hands.start();
    while (frames.length > 0) {
      now += 33;
      tick();
    }
    expect(calibrated[0]).toBe(false);
    expect(calibrated.at(-1)).toBe(true);
    expect(events.filter((e) => e.type !== "point")).toMatchObject([{ type: "pinch", hand: "right" }]);

    hands.recalibrate();
    now += 33;
    tick();
    expect(calibrated.at(-1)).toBe(false);
    hands.stop();
    vi.unstubAllGlobals();
  });

  it("says why when permission is refused", async () => {
    fakeCamera(async () => {
      throw Object.assign(new Error("no"), { name: "NotAllowedError" });
    });
    const onStatus = vi.fn();
    await createHandGestures({ onEvent: () => {}, onStatus }).start();
    expect(onStatus).toHaveBeenLastCalledWith("error", "Camera permission was refused.");
  });
});

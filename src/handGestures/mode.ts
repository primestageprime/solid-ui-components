// The gesture mode without a framework: open the camera, read both hands, run what
// the app has bound, and close again.
import { filter, find, flatMap, map } from "../fn";
import { type CameraStatus, createHandGestures, type HandGestureOptions, type HandGestures } from "./camera";
import {
  dispatchGestures,
  GESTURE_NAMES,
  type GestureBindingMap,
  type ModeEvent,
  type ModeGesture,
  inZone,
  NOTHING_PENDING,
  type Zone,
} from "./bindings";
import type { Head } from "./head";
import { INITIAL_TWO_HANDS, recognizeTwoHands } from "./twoHands";
import { MIDDLE_BASE } from "./pose";
import type { HandFrame, HandIdentity, HandSide, Landmark, SeenHand } from "./types";

/** What one camera frame showed: enough to draw, log or follow. */
export interface GestureFrame {
  /** What is recognized right now. */
  lit: readonly ModeGesture[];
  /** While the picture frame is up, how far apart its corners are, in hand sizes. */
  span: number | null;
  /** The landmarks of every hand in view, unmirrored. */
  joints: readonly Landmark[];
  /** What was newly heard. */
  events: readonly ModeEvent[];
  /** How far the calibration pose has got. Absent while the camera is off. */
  identity?: HandIdentity;
  /** Where each hand known to be right or left is, unmirrored. */
  marks?: readonly HandMark[];
  /** The head, its angles measured from rest. Absent unless the mode tracks it, null with no face. */
  head?: Head | null;
}

export interface HandMark {
  side: HandSide;
  at: Landmark;
}

/** Names to show: only once the pose has set them and while it is clear whose hand is whose. */
function marksOf(hands: readonly SeenHand[], identity: HandIdentity | undefined): HandMark[] {
  if (!identity?.calibrated || !identity.sure) return [];
  return flatMap(({ side, landmarks }) => (side ? [{ side, at: landmarks[MIDDLE_BASE] }] : []), hands);
}

const EMPTY_FRAME: GestureFrame = { lit: [], span: null, joints: [], events: [] };

export interface GestureModeOptions
  extends Pick<
    HandGestureOptions,
    "video" | "wasmUrl" | "modelUrl" | "loadDetector" | "config" | "head" | "faceModelUrl" | "loadFaceDetector" | "onHeadError"
  > {
  /** The part of the picture that counts. Default: all of it. */
  zone?: Zone;
  /** The camera going on, off or wrong, with why. */
  onStatus?: (status: CameraStatus, message?: string) => void;
}

export interface GestureMode {
  /** Where the camera plays. Put it on the page for a preview. */
  readonly video: HTMLVideoElement;
  readonly status: CameraStatus;
  /** Anything but off: an error stays open until closed, so it can be read. */
  readonly isOpen: boolean;
  /** Ask for the camera and start. Call from the user's own click or key. */
  open(): Promise<void>;
  /** Stop and release the camera. */
  close(): void;
  toggle(): void;
  /** Bind gestures to actions until the returned function is called. The newest binding wins. */
  bind(bindings: GestureBindingMap): () => void;
  /** Hear every frame until the returned function is called. */
  watch(listener: (frame: GestureFrame) => void): () => void;
  /** Forget which hand is which, and wait for the calibration pose again. */
  recalibrate(): void;
}

/** An action that throws is the app's fault to see, not a reason to lose the camera. */
function act(action: () => void): void {
  try {
    action();
  } catch (error) {
    queueMicrotask(() => {
      throw error;
    });
  }
}

export function createGestureMode(options: GestureModeOptions = {}): GestureMode {
  // Made on first use, so a server render never touches the document.
  let made = options.video;
  const video = () => (made ??= document.createElement("video"));
  let status: CameraStatus = "off";
  let tables: readonly GestureBindingMap[] = [];
  let listeners: readonly ((frame: GestureFrame) => void)[] = [];
  let state = INITIAL_TWO_HANDS;
  let pending = NOTHING_PENDING;

  const tell = (frame: GestureFrame) => {
    for (const listener of listeners) listener(frame);
  };
  const actionFor = (gesture: ModeGesture) => find((table) => Boolean(table[gesture]), tables)?.[gesture];

  const look = (_: unknown, frame: HandFrame) => {
    const hands = frame.hands ?? [];
    const [next, heard] = recognizeTwoHands(state, { ...frame, hands: inZone(hands, options.zone) });
    // Head moves are numbered from the same count, so one log holds both.
    const moved = map(
      (gesture, i): ModeEvent => ({ id: next.nextId + i, t: frame.t, gesture, replaces: [] }),
      frame.head?.moves ?? [],
    );
    state = { ...next, nextId: next.nextId + moved.length };
    const events: ModeEvent[] = [...heard, ...moved];
    tell({
      lit: [...next.lit, ...(frame.head?.lit ?? [])],
      span: next.span,
      joints: flatMap((hand) => hand.landmarks, hands),
      events,
      identity: frame.identity,
      marks: marksOf(hands, frame.identity),
      head: frame.head?.head,
    });
    if (status !== "on") return;
    const bound = filter((gesture) => Boolean(actionFor(gesture)), GESTURE_NAMES);
    const [waiting, fire] = dispatchGestures(pending, bound, events, frame.t);
    pending = waiting;
    for (const action of map(actionFor, fire)) {
      // An earlier action may have closed the mode.
      if (status !== "on") return;
      if (action) act(action);
    }
  };

  let camera: HandGestures | undefined;
  const make = () => createHandGestures({
    video: video(),
    wasmUrl: options.wasmUrl,
    modelUrl: options.modelUrl,
    loadDetector: options.loadDetector,
    head: options.head,
    faceModelUrl: options.faceModelUrl,
    loadFaceDetector: options.loadFaceDetector,
    onHeadError: options.onHeadError,
    config: options.config,
    maxHands: 2,
    // The two hands of a picture frame touch, and the usual 0.5 often misses one.
    minDetection: 0.2,
    onEvent: () => {},
    onFrame: look,
    onStatus: (next, message) => {
      status = next;
      if (next !== "on") {
        state = { ...INITIAL_TWO_HANDS, nextId: state.nextId };
        pending = NOTHING_PENDING;
        tell(EMPTY_FRAME);
      }
      options.onStatus?.(next, message);
    },
  });

  const isOpen = () => status !== "off";
  const open = () => {
    camera ??= make();
    return camera.start();
  };
  const close = () => camera?.stop();
  return {
    get video() {
      return video();
    },
    get status() {
      return status;
    },
    get isOpen() {
      return isOpen();
    },
    open,
    close,
    recalibrate: () => camera?.recalibrate(),
    toggle: () => {
      if (isOpen()) close();
      else void open();
    },
    bind: (bindings) => {
      tables = [bindings, ...tables];
      return () => {
        tables = filter((table) => table !== bindings, tables);
      };
    },
    watch: (listener) => {
      listeners = [...listeners, listener];
      return () => {
        listeners = filter((l) => l !== listener, listeners);
      };
    },
  };
}

import { INITIAL_STATE, type RecognizerState, recognize } from "./recognize";
import {
  DEFAULT_GESTURE_CONFIG,
  type GestureConfig,
  type GestureEvent,
  type HandFrame,
  type Landmark,
} from "./types";

export type CameraStatus = "off" | "starting" | "on" | "error";

export interface HandDetector {
  detect(video: HTMLVideoElement, t: number): readonly Landmark[] | null;
  close(): void;
}

export interface HandGestureOptions {
  /** Every gesture, as it happens. */
  onEvent: (event: GestureEvent) => void;
  /** Every camera frame, for a preview or a cursor. */
  onFrame?: (state: RecognizerState, frame: HandFrame) => void;
  onStatus?: (status: CameraStatus, message?: string) => void;
  /** A visible preview element. Omitted, the camera plays into a detached one. */
  video?: HTMLVideoElement;
  config?: Partial<GestureConfig>;
  /** Folder holding MediaPipe's wasm files (`@mediapipe/tasks-vision/wasm`). */
  wasmUrl?: string;
  /** MediaPipe's `hand_landmarker.task` model file. */
  modelUrl?: string;
  /** Replaces MediaPipe, for tests. */
  loadDetector?: () => Promise<HandDetector>;
}

export interface HandGestures {
  /** Ask for the camera and start reading hands. Never runs on its own. */
  start(): Promise<void>;
  /** Stop reading and release the camera. */
  stop(): void;
  readonly status: CameraStatus;
  setConfig(config: Partial<GestureConfig>): void;
}

// Same-origin by default, so nothing is fetched from anyone else.
const WASM_URL = "/mediapipe/wasm";
const MODEL_URL = "/mediapipe/hand_landmarker.task";

async function mediapipeDetector(wasmUrl: string, modelUrl: string): Promise<HandDetector> {
  const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks(wasmUrl);
  const create = (delegate: "GPU" | "CPU") =>
    HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: modelUrl, delegate },
      runningMode: "VIDEO",
      numHands: 1,
    });
  const landmarker = await create("GPU").catch(() => create("CPU"));
  return {
    detect: (video, t) => landmarker.detectForVideo(video, t).landmarks[0] ?? null,
    close: () => landmarker.close(),
  };
}

function messageFor(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError") return "Camera permission was refused.";
  if (name === "NotFoundError") return "No camera found.";
  if (name === "NotReadableError") return "The camera is in use by another app.";
  return `Hand tracking failed: ${error instanceof Error ? error.message : String(error)}`;
}

/** Hand gestures from the webcam. Off until `start()`; video never leaves the browser. */
export function createHandGestures(options: HandGestureOptions): HandGestures {
  let config: GestureConfig = { ...DEFAULT_GESTURE_CONFIG, ...options.config };
  let status: CameraStatus = "off";
  // Each stop() makes a new run, so a start that is still loading knows to give up.
  let run = 0;
  let release = () => {};

  const setStatus = (next: CameraStatus, message?: string) => {
    status = next;
    options.onStatus?.(next, message);
  };

  const stop = () => {
    run += 1;
    release();
    release = () => {};
    if (status !== "off") setStatus("off");
  };

  const start = async () => {
    if (status === "starting" || status === "on") return;
    const mine = ++run;
    setStatus("starting");
    let stream: MediaStream | null = null;
    let detector: HandDetector | null = null;
    let timer = 0;
    const video = options.video ?? document.createElement("video");
    const cleanup = () => {
      cancelAnimationFrame(timer);
      for (const track of stream?.getTracks() ?? []) track.stop();
      // A later run may already be showing its own stream on the same element.
      if (video.srcObject === stream) video.srcObject = null;
      detector?.close();
      detector = null;
    };
    release = cleanup;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      if (mine !== run) return cleanup();
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play();
      detector = await (options.loadDetector?.() ??
        mediapipeDetector(options.wasmUrl ?? WASM_URL, options.modelUrl ?? MODEL_URL));
      if (mine !== run) return cleanup();

      let state = INITIAL_STATE;
      let lastVideoTime = -1;
      const tick = () => {
        if (mine !== run || !detector) return;
        try {
          if (video.currentTime !== lastVideoTime && video.videoWidth) {
            lastVideoTime = video.currentTime;
            const t = performance.now();
            const frame: HandFrame = {
              t,
              landmarks: detector.detect(video, t),
              aspect: video.videoWidth / video.videoHeight,
            };
            const [next, events] = recognize(state, frame, config);
            state = next;
            options.onFrame?.(state, frame);
            for (const event of events) options.onEvent(event);
          }
        } catch (error) {
          stop();
          setStatus("error", messageFor(error));
          return;
        }
        timer = requestAnimationFrame(tick);
      };
      setStatus("on");
      tick();
    } catch (error) {
      cleanup();
      if (mine === run) setStatus("error", messageFor(error));
    }
  };

  return {
    start,
    stop,
    get status() {
      return status;
    },
    setConfig: (next) => {
      config = { ...config, ...next };
    },
  };
}

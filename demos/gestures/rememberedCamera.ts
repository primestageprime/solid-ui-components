// The gesture mode as both demo pages use it: "h" toggles it, and a camera that was on comes back after a reload.
import { onCleanup, onMount } from "../../src/internal/solid-compat";
import { type SolidGestureMode, type UseGestureModeOptions, useGestureMode } from "../../src/gestures";

/** Set while the user wants the camera on. */
const CAMERA_ON_KEY = "gestures-demo:camera-on";

export function useRememberedGestureMode(options: UseGestureModeOptions = {}): SolidGestureMode {
  // A hot reload closes the camera on its way out, which is not the user closing it.
  let leaving = false;
  onCleanup(() => {
    leaving = true;
  });
  const gestures: SolidGestureMode = useGestureMode({
    hotkey: "h",
    wasmUrl: `${import.meta.env.BASE_URL}mediapipe/wasm`,
    modelUrl: `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`,
    head: true,
    faceModelUrl: `${import.meta.env.BASE_URL}mediapipe/face_landmarker.task`,
    ...options,
    // Only closing it forgets: a reload or a camera error must not.
    onStatus: () =>
      queueMicrotask(() => {
        if (leaving) return;
        if (gestures.status === "on") localStorage.setItem(CAMERA_ON_KEY, "1");
        if (gestures.status === "off") localStorage.removeItem(CAMERA_ON_KEY);
      }),
  });
  onMount(() => {
    if (localStorage.getItem(CAMERA_ON_KEY)) void gestures.open();
  });
  return gestures;
}

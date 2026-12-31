// The gesture mode in a Solid app: an icon and a key that open it, gesture bindings
// that live as long as the component, and a camera preview.
import { createSignal, For, type JSX, onCleanup, Show } from "solid-js";
import { SpacedStack } from "../components/Layout";
import { CardSurface } from "../components/Surface";
import { NoteText } from "../components/Text";
import { TooltipIconButton } from "../components/TooltipIconButton";
import { useHotkey } from "../hooks/hotkeys/useHotkey";
import type { GestureBindingMap } from "./bindings";
import type { CameraStatus } from "./camera";
import { createGestureMode, type GestureFrame, type GestureMode, type GestureModeOptions } from "./mode";
import type { Landmark } from "./types";
import "./GestureMode.css";

export interface UseGestureModeOptions extends GestureModeOptions {
  /** The key that opens and closes the mode, as SUI's hotkeys spell it ("Shift+H", "g h"). */
  hotkey?: string;
  /** Gestures to actions, bound while the component lives. */
  bindings?: GestureBindingMap;
}

export interface SolidGestureMode extends GestureMode {
  /** Why the camera failed, else empty. */
  readonly problem: string;
  /** The key that toggles the mode, if one was given. */
  readonly hotkey: string | undefined;
}

/**
 * The gesture mode for a component: closed until the icon or the key opens it, Escape
 * closes it, and it releases the camera when the component goes. `status`, `isOpen` and
 * `problem` are reactive.
 */
export function useGestureMode(options: UseGestureModeOptions = {}): SolidGestureMode {
  const [status, setStatus] = createSignal<CameraStatus>("off");
  const [problem, setProblem] = createSignal("");
  const mode = createGestureMode({
    ...options,
    onStatus: (next, message) => {
      setStatus(next);
      setProblem(message ?? "");
      options.onStatus?.(next, message);
    },
  });
  if (options.bindings) onCleanup(mode.bind(options.bindings));
  onCleanup(mode.close);
  useHotkey({ keys: () => (options.hotkey ? [options.hotkey] : []), run: mode.toggle });
  useHotkey({ keys: () => (status() === "off" ? [] : ["Escape"]), run: mode.close });
  return {
    get video() {
      return mode.video;
    },
    get status() {
      return status();
    },
    get isOpen() {
      return status() !== "off";
    },
    get problem() {
      return problem();
    },
    hotkey: options.hotkey,
    open: mode.open,
    close: mode.close,
    toggle: mode.toggle,
    bind: mode.bind,
    watch: mode.watch,
  };
}

/** Bind gestures to actions for as long as the calling component lives. */
export function useGestureBindings(mode: GestureMode, bindings: GestureBindingMap): void {
  onCleanup(mode.bind(bindings));
}

/** The icon that opens and closes the gesture mode. */
export function GestureModeButton(props: { gestures: SolidGestureMode }) {
  return (
    <TooltipIconButton
      icon="hand"
      label={props.gestures.hotkey ? `Hand gestures (${props.gestures.hotkey})` : "Hand gestures"}
      pressed={props.gestures.isOpen}
      onClick={props.gestures.toggle}
    />
  );
}

const W = 640;
const H = 480;

/** The mirrored camera picture with a dot on each landmark. `children` draw on top, 640 by 480. */
export function GestureStage(props: { gestures: GestureMode; children?: JSX.Element }) {
  const [joints, setJoints] = createSignal<readonly Landmark[]>([]);
  onCleanup(props.gestures.watch((frame: GestureFrame) => setJoints(frame.joints)));
  const video = props.gestures.video;
  video.setAttribute("aria-label", "Camera view");
  return (
    <div class="sui-gesture-stage">
      {video}
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {props.children}
        <For each={joints()}>
          {(j) => <circle class="sui-gesture-joint" cx={(1 - j.x) * W} cy={j.y * H} r={4} />}
        </For>
      </svg>
    </div>
  );
}

/** The camera in a corner while the mode is open, with why when it fails. */
export function GestureModePanel(props: { gestures: SolidGestureMode }) {
  return (
    <Show when={props.gestures.isOpen}>
      <div class="sui-gesture-panel">
        <CardSurface>
          <SpacedStack>
            <TooltipIconButton icon="close" label="Close hand gestures (Escape)" onClick={props.gestures.close} />
            <Show when={props.gestures.problem}>
              <NoteText>{props.gestures.problem}</NoteText>
            </Show>
            <GestureStage gestures={props.gestures} />
          </SpacedStack>
        </CardSurface>
      </div>
    </Show>
  );
}

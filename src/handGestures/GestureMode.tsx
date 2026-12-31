// The gesture mode in a Solid app: an icon and a key that open it, gesture bindings
// that live as long as the component, and a camera preview.
import { createSignal, onCleanup } from "../internal/solid-compat";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { SpacedStack } from "../components/Layout";
import { CardSurface } from "../components/Surface";
import { NoteText } from "../components/Text";
import { TooltipIconButton } from "../components/TooltipIconButton";
import { useHotkey } from "../hooks/hotkeys/useHotkey";
import type { GestureBindingMap } from "./bindings";
import type { CameraStatus } from "./camera";
import { createGestureMode, type GestureFrame, type GestureMode, type GestureModeOptions, type HandMark } from "./mode";
import type { Head } from "./head";
import type { HandIdentity, Landmark } from "./types";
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
  // Kept apart: the camera comes on after head tracking has already failed.
  const [headProblem, setHeadProblem] = createSignal("");
  const mode = createGestureMode({
    ...options,
    onHeadError: (message) => {
      setHeadProblem(message);
      options.onHeadError?.(message);
    },
    onStatus: (next, message) => {
      setStatus(next);
      setProblem(message ?? "");
      if (next === "starting" || next === "off") setHeadProblem("");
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
      return problem() || headProblem();
    },
    hotkey: options.hotkey,
    open: mode.open,
    close: mode.close,
    toggle: mode.toggle,
    bind: mode.bind,
    watch: mode.watch,
    recalibrate: mode.recalibrate,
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

/** What to ask of the user until right and left are set. */
function askOf({ progress }: HandIdentity): string {
  if (progress === 0) return "Both hands up, fingers spread, sets left and right";
  return `Hold still ${Math.round(progress * 100)}%`;
}

/**
 * The mirrored camera picture with a dot on each landmark, a ring on a tracked head, the calibration pose's prompt
 * until it is made and an L or R on each hand after. `children` draw on top, 640 by 480.
 */
export function GestureStage(props: { gestures: GestureMode; children?: JSX.Element }) {
  const [joints, setJoints] = createSignal<readonly Landmark[]>([]);
  const [marks, setMarks] = createSignal<readonly HandMark[]>([]);
  const [identity, setIdentity] = createSignal<HandIdentity | null>(null);
  const [head, setHead] = createSignal<Head | null>(null);
  onCleanup(
    props.gestures.watch((frame: GestureFrame) => {
      setJoints(frame.joints);
      setMarks(frame.marks ?? []);
      setIdentity(frame.identity ?? null);
      setHead(frame.head ?? null);
    }),
  );
  const ask = () => {
    const now = identity();
    return now && !now.calibrated ? askOf(now) : "";
  };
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
        <Show when={head()}>
          {(seen) => (
            // A ring on the nose that leans with the head, with a line toward where it faces.
            <g class="sui-gesture-head" transform={`translate(${seen().x * W} ${seen().y * H}) rotate(${seen().tilt})`}>
              <circle r={(seen().size * W) / 2} />
              <line x1={0} y1={0} x2={seen().turn * 3} y2={-seen().nod * 3} />
            </g>
          )}
        </Show>
        <For each={marks()}>
          {(mark) => (
            <text class="sui-gesture-mark" x={(1 - mark.at.x) * W} y={mark.at.y * H}>
              {mark.side === "left" ? "L" : "R"}
            </text>
          )}
        </For>
        <Show when={ask()}>
          <text class="sui-gesture-prompt" x={W / 2} y={H - 16}>
            {ask()}
          </text>
        </Show>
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

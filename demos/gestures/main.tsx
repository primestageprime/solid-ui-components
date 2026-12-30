import { createSignal, For, onCleanup, Show } from "solid-js";
import { render } from "solid-js/web";
import { DefaultButton, PrimaryButton } from "../../src/components/Button";
import { ClusterRow, SpacedStack, TightStack } from "../../src/components/Layout";
import { Slider } from "../../src/components/Slider";
import { NoteText, SectionTitle } from "../../src/components/Text";
import {
  type CameraStatus,
  createHandGestures,
  DEFAULT_GESTURE_CONFIG,
  type GestureConfig,
  type GestureEvent,
  INITIAL_STATE,
  type Landmark,
} from "../../src/gestures";
import { loadBaseline, loadTheme } from "../../src/themes/loader";
import "./demo.css";

const W = 640;
const H = 480;
const TILES = [0, 1, 2, 3, 4, 5];
const tileAt = (i: number) => ({ x: 20 + (i % 3) * 205, y: 40 + Math.floor(i / 3) * 210, w: 190, h: 190 });

const SLIDERS: [keyof GestureConfig, string, number, number, number][] = [
  ["pointHoldMs", "Point: hold (ms)", 0, 600, 20],
  ["pinchHoldMs", "Pinch: hold (ms)", 0, 600, 20],
  ["openHoldMs", "Swipe: hold still to arm (ms)", 50, 1000, 50],
  ["fistHoldMs", "Fist: hold (ms)", 100, 2000, 100],
  ["fingersHoldMs", "Two or three fingers: hold (ms)", 100, 1500, 50],
  ["graceMs", "Flicker ignored (ms)", 0, 500, 10],
  ["pinchEnter", "Pinch: closes at", 0.1, 0.8, 0.05],
  ["pinchExit", "Pinch: opens at", 0.2, 1.2, 0.05],
  ["swipeDistance", "Swipe: travel (part of frame)", 0.08, 0.6, 0.02],
  ["swipeWindowMs", "Swipe: within (ms)", 150, 1000, 50],
  ["swipeStill", "Swipe: stillness", 0.01, 0.2, 0.01],
  ["swipeCooldownMs", "Swipe: pause after (ms)", 0, 2000, 100],
  ["smoothingMs", "Cursor smoothing (ms)", 0, 400, 10],
  ["margin", "Cursor edge margin", 0, 0.4, 0.02],
];

function Demo() {
  const [status, setStatus] = createSignal<CameraStatus>("off");
  const [problem, setProblem] = createSignal("");
  const [state, setState] = createSignal(INITIAL_STATE);
  const [joints, setJoints] = createSignal<readonly Landmark[]>([]);
  const [config, setConfig] = createSignal(DEFAULT_GESTURE_CONFIG);
  const [log, setLog] = createSignal<string[]>([]);
  const [picked, setPicked] = createSignal<number[]>([]);
  const [page, setPage] = createSignal({ x: 0, y: 0 });
  const [copied, setCopied] = createSignal(false);
  let video!: HTMLVideoElement;
  let hands: ReturnType<typeof createHandGestures> | undefined;

  const onEvent = (e: GestureEvent) => {
    if (e.type === "point") return;
    setLog((l) => [e.type === "swipe" ? `swipe ${e.direction}` : e.type, ...l].slice(0, 8));
    if (e.type === "pinch") {
      const hit = TILES.find((i) => {
        const t = tileAt(i);
        const x = e.x * W;
        const y = e.y * H;
        return x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h;
      });
      if (hit !== undefined) setPicked((p) => (p.includes(hit) ? p.filter((i) => i !== hit) : [...p, hit]));
    }
    if (e.type === "fist") {
      setPicked([]);
      setPage({ x: 0, y: 0 });
    }
    if (e.type === "swipe") {
      const step = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[e.direction];
      setPage((p) => ({ x: p.x + step[0], y: p.y + step[1] }));
    }
  };

  const toggle = () => {
    if (status() === "on" || status() === "starting") return hands?.stop();
    hands ??= createHandGestures({
      video,
      config: config(),
      wasmUrl: `${import.meta.env.BASE_URL}mediapipe/wasm`,
      modelUrl: `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`,
      onEvent,
      onFrame: (next, frame) => {
        setState(next);
        setJoints(frame.landmarks ?? []);
      },
      onStatus: (next, message) => {
        setStatus(next);
        setProblem(message ?? "");
        if (next !== "on") {
          setState(INITIAL_STATE);
          setJoints([]);
        }
      },
    });
    void hands.start();
  };
  onCleanup(() => hands?.stop());

  const tune = (key: keyof GestureConfig, value: number) => {
    const next = { ...config(), [key]: Math.round(value * 100) / 100 };
    setConfig(next);
    setCopied(false);
    hands?.setConfig(next);
  };

  const line = () => {
    if (problem()) return problem();
    if (status() === "starting") return "Starting the camera…";
    if (status() === "off") return "Camera off. Video stays in this browser.";
    return `${state().pose}${state().armed ? " · swipe armed" : ""} · page ${page().x}, ${page().y}`;
  };

  return (
    <div class="gesture-page">
      <SpacedStack>
        <SectionTitle>Hand gestures</SectionTitle>
        <ClusterRow>
          <PrimaryButton onClick={toggle}>
            {status() === "on" || status() === "starting" ? "Turn camera off" : "Turn camera on"}
          </PrimaryButton>
          <NoteText>{line()}</NoteText>
        </ClusterRow>
        <div class="gesture-stage">
          <video ref={video} muted playsinline />
          <svg viewBox={`0 0 ${W} ${H}`} aria-label="Camera view with hand, cursor and six targets">
            <For each={TILES}>
              {(i) => (
                <rect
                  class="gesture-tile"
                  classList={{ picked: picked().includes(i) }}
                  x={tileAt(i).x}
                  y={tileAt(i).y}
                  width={tileAt(i).w}
                  height={tileAt(i).h}
                />
              )}
            </For>
            <For each={joints()}>
              {(j) => <circle class="gesture-joint" cx={(1 - j.x) * W} cy={j.y * H} r={4} />}
            </For>
            <Show when={state().cursor}>
              {(c) => <circle class="gesture-cursor" cx={c().x * W} cy={c().y * H} r={14} />}
            </Show>
            <rect class="gesture-held" x={0} y={H - 4} width={W * state().progress} height={4} />
          </svg>
        </div>
        <NoteText>
          Point with your index finger to move. Pinch to pick a box. Hold an open palm still, then swipe.
          Hold a fist to clear.
        </NoteText>
        <NoteText>Heard: {log().join(", ") || "nothing yet"}</NoteText>
        <TightStack>
          <For each={SLIDERS}>
            {([key, label, min, max, step]) => (
              <Slider label={label} min={min} max={max} step={step} value={config()[key]} onChange={(v) => tune(key, v)} />
            )}
          </For>
        </TightStack>
        <ClusterRow>
          <DefaultButton
            onClick={() => {
              void navigator.clipboard.writeText(JSON.stringify(config(), null, 2));
              setCopied(true);
            }}
          >
            {copied() ? "Copied" : "Copy settings"}
          </DefaultButton>
          <DefaultButton onClick={() => SLIDERS.forEach(([k]) => tune(k, DEFAULT_GESTURE_CONFIG[k]))}>
            Reset
          </DefaultButton>
        </ClusterRow>
      </SpacedStack>
    </div>
  );
}

loadBaseline();
loadTheme("hud");
render(() => <Demo />, document.getElementById("root") as HTMLElement);

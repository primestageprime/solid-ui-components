import { createSignal, For, onCleanup, Show } from "solid-js";
import { createStore } from "solid-js/store";
import { render } from "solid-js/web";
import { DefaultButton, PrimaryButton } from "../../src/components/Button";
import { GestureBindings } from "../../src/components/GestureVocabulary";
import { ClusterRow, SpacedStack, TightStack } from "../../src/components/Layout";
import { Slider } from "../../src/components/Slider";
import { NoteText, SectionTitle } from "../../src/components/Text";
import {
  type CameraStatus,
  applyCommand,
  COMMANDS,
  createHandGestures,
  createTargets,
  DEFAULT_GESTURE_CONFIG,
  type ElementView,
  type GestureConfig,
  type GestureEvent,
  GESTURES,
  gestureName,
  type GestureName,
  type HandsState,
  INITIAL_HANDS,
  INITIAL_STATE,
  INITIAL_VIEW,
  type Landmark,
  loadVocabulary,
  saveVocabulary,
  type Vocabulary,
} from "../../src/gestures";
import { loadBaseline, loadTheme } from "../../src/themes/loader";
import "./demo.css";

const W = 640;
const H = 480;
const TILES = [0, 1, 2, 3, 4, 5];
const tileAt = (i: number) => ({ x: 20 + (i % 3) * 205, y: 40 + Math.floor(i / 3) * 210, w: 190, h: 190 });

const SLIDERS: [keyof GestureConfig, string, number, number, number][] = [
  ["calibrateHoldMs", "Both hands up: hold (ms)", 200, 3000, 100],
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
  const [both, setBoth] = createSignal(INITIAL_HANDS);
  const [lead, setLead] = createSignal<readonly Landmark[]>([]);
  const sides = () => both().sides;
  /** Each hand in view, with its letter once the pose has set it. */
  const drawn = (): { letter: string; joints: readonly Landmark[] }[] =>
    sides().calibrated
      ? [
          { letter: "R", joints: sides().right?.landmarks ?? [] },
          { letter: "L", joints: sides().left?.landmarks ?? [] },
        ].filter((h) => h.joints.length > 0)
      : [{ letter: "", joints: lead() }];
  const [config, setConfig] = createSignal(DEFAULT_GESTURE_CONFIG);
  const [log, setLog] = createSignal<string[]>([]);
  const [views, setViews] = createStore<ElementView[]>(TILES.map(() => ({ ...INITIAL_VIEW, count: 5 })));
  const [vocabulary, setVocabulary] = createSignal(loadVocabulary());
  const [heard, setHeard] = createSignal<{ gesture: GestureName }>();
  let recording = false;
  // Each box is an element that accepts every command.
  const targets = createTargets();
  for (const i of TILES) {
    const t = tileAt(i);
    targets.register({
      id: `box ${i + 1}`,
      accepts: COMMANDS.map((c) => c.id),
      rect: () => ({ left: t.x, top: t.y, width: t.w, height: t.h }),
      run: (command) => setViews(i, (view) => applyCommand(view, command)),
    });
  }
  const bindTo = (next: Vocabulary) => {
    setVocabulary(next);
    saveVocabulary(next);
  };
  const reset = () => setViews({ from: 0, to: TILES.length - 1 }, { ...INITIAL_VIEW, count: 5 });
  const [copied, setCopied] = createSignal(false);
  let video!: HTMLVideoElement;
  let hands: ReturnType<typeof createHandGestures> | undefined;

  const onEvent = (e: GestureEvent) => {
    const name = gestureName(e);
    // Read before telling the screen: hearing it ends the recording at once.
    const wasRecording = recording;
    if (name) setHeard({ gesture: name });
    const gesture = GESTURES.find((g) => g.id === name)?.label;
    const label = gesture && [e.hand, gesture].filter(Boolean).join(" ");
    // While recording, gestures only move the cursor.
    if (wasRecording && name) return;
    const done = targets.dispatch(e, vocabulary(), { width: W, height: H });
    if (!label) return;
    const what = done ? `${done.command.id} on ${done.target?.id ?? "nothing"}` : "no command";
    setLog((l) => [`${label}: ${what}`, ...l].slice(0, 5));
  };

  const toggle = () => {
    if (status() === "on" || status() === "starting") return hands?.stop();
    hands ??= createHandGestures({
      video,
      config: config(),
      wasmUrl: `${import.meta.env.BASE_URL}mediapipe/wasm`,
      modelUrl: `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`,
      onEvent,
      onFrame: (next, frame, hands) => {
        setState(next);
        setBoth(hands);
        setLead(frame.landmarks ?? []);
      },
      onStatus: (next, message) => {
        setStatus(next);
        setProblem(message ?? "");
        if (next !== "on") {
          setState(INITIAL_STATE);
          setBoth(INITIAL_HANDS);
          setLead([]);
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
    if (!sides().calibrated) return "Hold both hands up, fingers spread, to set right and left.";
    if (!sides().sure) return "Working out which hand is which…";
    return `${both().lead.hand}: ${state().pose}${state().armed ? " · swipe armed" : ""}`;
  };

  return (
    <div class="gesture-page">
      <SpacedStack>
        <SectionTitle>Hand gestures</SectionTitle>
        <ClusterRow>
          <PrimaryButton onClick={toggle}>
            {status() === "on" || status() === "starting" ? "Turn camera off" : "Turn camera on"}
          </PrimaryButton>
          <Show when={sides().calibrated}>
            <DefaultButton onClick={() => hands?.recalibrate()}>Set the hands again</DefaultButton>
          </Show>
          <NoteText>{line()}</NoteText>
        </ClusterRow>
        <div class="gesture-stage">
          <video ref={video} muted playsinline />
          <svg viewBox={`0 0 ${W} ${H}`} aria-label="Camera view with hand, cursor and six targets">
            <For each={TILES}>
              {(i) => {
                const t = tileAt(i);
                const v = () => views[i];
                const side = () => t.w * Math.min(1, v().zoom * 0.8);
                return (
                  <g opacity={v().dismissed ? 0.2 : 1}>
                    <rect
                      class="gesture-tile"
                      classList={{ picked: v().selected }}
                      x={t.x + (t.w - side()) / 2 + v().panX * 12}
                      y={t.y + (t.h - side()) / 2 + v().panY * 12}
                      width={side()}
                      height={side()}
                    />
                    <text class="gesture-label" x={t.x + t.w / 2} y={t.y + t.h / 2}>
                      {`${i + 1}${v().open ? " open" : ""} · ${v().index + 1}/${v().count} · ${v().presses}×`}
                    </text>
                  </g>
                );
              }}
            </For>
            <For each={drawn()}>
              {({ letter, joints }) => (
                <>
                  <For each={joints}>
                    {(j) => <circle class="gesture-joint" cx={(1 - j.x) * W} cy={j.y * H} r={4} />}
                  </For>
                  <Show when={letter}>
                    <text class="gesture-hand" x={(1 - joints[9].x) * W} y={joints[9].y * H}>
                      {letter}
                    </text>
                  </Show>
                </>
              )}
            </For>
            <Show when={state().cursor}>
              {(c) => <circle class="gesture-cursor" cx={c().x * W} cy={c().y * H} r={14} />}
            </Show>
            <rect class="gesture-held" x={0} y={H - 4} width={W * (sides().calibrated ? state().progress : sides().progress)} height={4} />
          </svg>
        </div>
        <NoteText>
          Point with your index finger to move. Pinch, fist, two or three fingers act on the box under
          the cursor. For a swipe, hold an open palm still, then move.
        </NoteText>
        <NoteText>Heard: {log().join(", ") || "nothing yet"}</NoteText>
        <DefaultButton onClick={reset}>Reset the boxes</DefaultButton>
        <SectionTitle>Your vocabulary</SectionTitle>
        <GestureBindings
          vocabulary={vocabulary()}
          onChange={bindTo}
          heard={heard()}
          onRecording={(on) => {
            recording = on;
          }}
        />
        <SectionTitle>Tuning</SectionTitle>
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

import { createSignal, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { render } from "solid-js/web";
import { PrimaryButton } from "../../src/components/Button";
import { SpacedStack } from "../../src/components/Layout";
import { CardSurface } from "../../src/components/Surface";
import { NoteText, SectionTitle, TextSublabel } from "../../src/components/Text";
import {
  type CameraStatus,
  createHandGestures,
  DEFAULT_GESTURE_CONFIG,
  type HandFrame,
  type HandShape,
  type HandSide,
  INITIAL_TWO_HANDS,
  type Landmark,
  recognizeTwoHands,
  type SwipeDirection,
  type TwoHandGesture,
} from "../../src/gestures";
import { loadBaseline, loadTheme } from "../../src/themes/loader";
import { Die } from "./Die";
import { moveDie, STILL_DIE } from "./dieMotion";
import { EventLog, type LoggedGesture } from "./EventLog";
import { ChordPose, FramePose, HandPose, SwipePose } from "./HandPose";
import "./demo.css";

interface Card {
  gesture: TwoHandGesture;
  says: string;
  /** The picture on the card. */
  picture: () => JSX.Element;
  /** Takes the full row of the grid. */
  wide?: boolean;
}

const SIDES: HandSide[] = ["left", "right"];
const SHAPES: HandShape[] = ["palm", "fist"];
const WAYS: SwipeDirection[] = ["left", "right", "up", "down"];

/** The cards, left hands before right ones, as the mirrored picture shows them. */
const CARDS: Card[] = [
  ...SHAPES.flatMap((shape) =>
    SIDES.map((side): Card => ({
      gesture: `${side} ${shape}`,
      says: `Hold up your ${side} ${shape}.`,
      picture: () => <HandPose side={side} shape={shape} />,
    })),
  ),
  ...SHAPES.flatMap((left) =>
    SHAPES.map((right): Card => ({
      gesture: `left ${left} + right ${right}`,
      says: `Left ${left} and right ${right} together.`,
      picture: () => <ChordPose left={left} right={right} />,
    })),
  ),
  ...SIDES.flatMap((side) =>
    WAYS.map((direction): Card => ({
      gesture: `${side} hand swipe ${direction}`,
      says: `Swipe ${direction} with your ${side} hand.`,
      picture: () => <SwipePose side={side} direction={direction} />,
    })),
  ),
  {
    gesture: "picture frame",
    says: "Make a picture frame with your thumbs and forefingers.",
    picture: () => <FramePose />,
    wide: true,
  },
];

/** A gesture's name as the log and cards show it. */
const nameOf = (gesture: TwoHandGesture) => gesture[0].toUpperCase() + gesture.slice(1);

/** Set while the user wants the camera on, so a reload can turn it back on. */
const CAMERA_ON_KEY = "gestures-demo:camera-on";

const W = 640;
const H = 480;
/** The four quadrant boxes, as the mirrored picture shows them. */
const QUADRANTS = [0, 1, 2, 3].map((i) => ({ x: ((i % 2) * W) / 2, y: (Math.floor(i / 2) * H) / 2 }));

function Demo() {
  const [status, setStatus] = createSignal<CameraStatus>("off");
  const [problem, setProblem] = createSignal("");
  const running = () => status() === "on" || status() === "starting";
  const [lit, setLit] = createSignal<readonly TwoHandGesture[]>([]);
  const [events, setEvents] = createSignal<LoggedGesture[]>([]);
  const [die, setDie] = createSignal(STILL_DIE);
  const [joints, setJoints] = createSignal<readonly Landmark[]>([]);
  let state = INITIAL_TWO_HANDS;
  const look = (frame: HandFrame) => {
    setJoints((frame.hands ?? []).flatMap((hand) => hand.landmarks));
    const [next, heard] = recognizeTwoHands(state, frame);
    state = next;
    setLit(next.lit);
    setDie((now) => moveDie(now, heard.map((h) => h.gesture), next.span));
    for (const { id, gesture, replaces } of heard) {
      setEvents((rows) => [
        { id, at: Date.now(), gesture: nameOf(gesture) },
        ...rows.filter((row) => !replaces.includes(row.id)),
      ]);
    }
  };
  let video!: HTMLVideoElement;
  let hands: ReturnType<typeof createHandGestures> | undefined;

  const start = () => {
    hands ??= createHandGestures({
      video,
      config: DEFAULT_GESTURE_CONFIG,
      maxHands: 2,
      // The two hands of a picture frame touch, and the usual 0.5 often misses one.
      minDetection: 0.2,
      wasmUrl: `${import.meta.env.BASE_URL}mediapipe/wasm`,
      modelUrl: `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`,
      onEvent: () => {},
      onFrame: (_, frame) => look(frame),
      onStatus: (next, message) => {
        setStatus(next);
        setProblem(message ?? "");
        if (next !== "on") {
          state = { ...INITIAL_TWO_HANDS, nextId: state.nextId };
          setLit([]);
          setDie((now) => moveDie(now, [], null));
          setJoints([]);
        }
      },
    });
    void hands.start();
  };
  // Only the button changes what is saved: a reload also stops the camera, but must not forget it.
  const toggle = () => {
    if (running()) {
      localStorage.removeItem(CAMERA_ON_KEY);
      hands?.stop();
    } else {
      localStorage.setItem(CAMERA_ON_KEY, "1");
      start();
    }
  };
  onMount(() => {
    if (localStorage.getItem(CAMERA_ON_KEY)) start();
  });
  onCleanup(() => hands?.stop());

  return (
    <div class="gesture-page">
      <SpacedStack>
        <SectionTitle>Hand gestures</SectionTitle>
        <div>
          <PrimaryButton onClick={toggle}>{running() ? "Turn camera off" : "Turn camera on"}</PrimaryButton>
        </div>
        <Show when={problem()}>
          <NoteText>{problem()}</NoteText>
        </Show>
        <div class="gesture-columns">
          <div class="flashcard-grid">
            <For each={CARDS}>
              {(card) => (
                <CardSurface
                  class="flashcard"
                  classList={{ recognized: lit().includes(card.gesture), wide: card.wide }}
                  data-card={nameOf(card.gesture)}
                  data-recognized={lit().includes(card.gesture)}
                >
                  <div class="flashcard-row">
                    <TextSublabel>{card.says}</TextSublabel>
                    {card.picture()}
                  </div>
                </CardSurface>
              )}
            </For>
          </div>
          <div class="gesture-center">
            <div class="gesture-stage">
              <video ref={video} muted playsinline aria-label="Camera view" />
              <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                <For each={QUADRANTS}>
                  {(q) => <rect class="gesture-quadrant" x={q.x} y={q.y} width={W / 2} height={H / 2} />}
                </For>
                <For each={joints()}>
                  {(j) => <circle class="gesture-joint" cx={(1 - j.x) * W} cy={j.y * H} r={4} />}
                </For>
              </svg>
            </div>
            <Die die={die()} />
          </div>
          <EventLog events={events()} />
        </div>
      </SpacedStack>
    </div>
  );
}

loadBaseline();
loadTheme("hud");
render(() => <Demo />, document.getElementById("root") as HTMLElement);

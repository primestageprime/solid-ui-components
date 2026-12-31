import { createSignal, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { render } from "solid-js/web";
import { PrimaryButton } from "../../src/components/Button";
import { SpacedStack } from "../../src/components/Layout";
import { CardSurface } from "../../src/components/Surface";
import { NoteText, SectionTitle, TextSublabel } from "../../src/components/Text";
import {
  GESTURE_NAMES,
  type GestureBindingMap,
  GestureModeButton,
  GestureStage,
  type HandShape,
  type HandSide,
  type SwipeDirection,
  type TwoHandGesture,
  useGestureMode,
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

/** What the die acts on: a swipe by either hand spins it, a right fist stops it. */
const DIE_GESTURES = GESTURE_NAMES.filter((name) => name.includes("swipe") || name === "right fist");

function Demo() {
  const [lit, setLit] = createSignal<readonly TwoHandGesture[]>([]);
  const [events, setEvents] = createSignal<LoggedGesture[]>([]);
  const [die, setDie] = createSignal(STILL_DIE);
  const spin = (gesture: TwoHandGesture) => () =>
    setDie((now) => ({ ...now, spin: moveDie(now, [gesture], null).spin }));
  // A hot reload closes the camera on its way out, which is not the user closing it.
  let leaving = false;
  onCleanup(() => {
    leaving = true;
  });
  const gestures = useGestureMode({
    hotkey: "h",
    bindings: Object.fromEntries(DIE_GESTURES.map((name) => [name, spin(name)])) as GestureBindingMap,
    wasmUrl: `${import.meta.env.BASE_URL}mediapipe/wasm`,
    modelUrl: `${import.meta.env.BASE_URL}mediapipe/hand_landmarker.task`,
    // Only closing it forgets: a reload or a camera error must not.
    onStatus: () =>
      queueMicrotask(() => {
        if (leaving) return;
        if (gestures.status === "on") localStorage.setItem(CAMERA_ON_KEY, "1");
        if (gestures.status === "off") localStorage.removeItem(CAMERA_ON_KEY);
      }),
  });
  onCleanup(
    gestures.watch((frame) => {
      setLit(frame.lit);
      // The picture frame zooms the die by how far apart its corners are.
      setDie((now) => moveDie(now, [], frame.span));
      for (const { id, gesture, replaces } of frame.events) {
        setEvents((rows) => [
          { id, at: Date.now(), gesture: nameOf(gesture) },
          ...rows.filter((row) => !replaces.includes(row.id)),
        ]);
      }
    }),
  );
  onMount(() => {
    if (localStorage.getItem(CAMERA_ON_KEY)) void gestures.open();
  });

  return (
    <div class="gesture-page">
      <SpacedStack>
        <SectionTitle>Hand gestures</SectionTitle>
        <div>
          <PrimaryButton onClick={gestures.toggle}>
            {gestures.isOpen ? "Turn camera off" : "Turn camera on"}
          </PrimaryButton>
          <GestureModeButton gestures={gestures} />
        </div>
        <Show when={gestures.problem}>
          <NoteText>{gestures.problem}</NoteText>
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
            <GestureStage gestures={gestures}>
              <For each={QUADRANTS}>
                {(q) => <rect class="gesture-quadrant" x={q.x} y={q.y} width={W / 2} height={H / 2} />}
              </For>
            </GestureStage>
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

import { attrValue, createSignal, onCleanup } from "../../src/internal/solid-compat";
import { For, Show } from "solid-js";
import { render } from "@solidjs/web";
import { PrimaryButton, SecondaryButton } from "../../src/components/Button";
import { SpacedStack } from "../../src/components/Layout";
import { CardSurface } from "../../src/components/Surface";
import { NoteText, SectionTitle, TextSublabel } from "../../src/components/Text";
import {
  GESTURE_NAMES,
  type GestureBindingMap,
  GestureModeButton,
  GestureStage,
  type ModeGesture,
} from "../../src/gestures";
import { useHotkey } from "../../src/hooks/hotkeys/useHotkey";
import { loadBaseline, loadTheme } from "../../src/themes/loader";
import { CARDS, nameOf } from "./cards";
import { Die } from "./Die";
import { moveDie, STILL_DIE } from "./dieMotion";
import { EventLog, type LoggedGesture } from "./EventLog";
import { HeadReadout } from "./HeadReadout";
import { useRememberedGestureMode } from "./rememberedCamera";
import "./demo.css";

const W = 640;
const H = 480;
/** The four quadrant boxes, as the mirrored picture shows them. */
const QUADRANTS = [0, 1, 2, 3].map((i) => ({ x: ((i % 2) * W) / 2, y: (Math.floor(i / 2) * H) / 2 }));

/** What the die acts on: a swipe by either hand or a head turn, up or down spins it; a right fist stops it. */
const DIE_GESTURES = GESTURE_NAMES.filter(
  (name) => name.includes("swipe") || /^head (turn|up|down)/.test(name) || name === "right fist",
);

function Demo() {
  const [lit, setLit] = createSignal<readonly ModeGesture[]>([]);
  const [events, setEvents] = createSignal<LoggedGesture[]>([]);
  const [die, setDie] = createSignal(STILL_DIE);
  const spin = (gesture: ModeGesture) => () =>
    setDie((now) => ({ ...now, spin: moveDie(now, [gesture], null).spin }));
  const gestures = useRememberedGestureMode({
    bindings: Object.fromEntries(DIE_GESTURES.map((name) => [name, spin(name)])) as GestureBindingMap,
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
  useHotkey({ keys: () => ["t"], run: () => location.assign("trainer.html") });

  return (
    <div class="gesture-page">
      <SpacedStack>
        <SectionTitle>Hand and head gestures</SectionTitle>
        <div>
          <PrimaryButton onClick={gestures.toggle}>
            {gestures.isOpen ? "Turn camera off" : "Turn camera on"}
          </PrimaryButton>
          <GestureModeButton gestures={gestures} />
          <SecondaryButton onClick={() => location.assign("trainer.html")}>Flashcard trainer (t)</SecondaryButton>
        </div>
        <Show when={gestures.problem}>
          <NoteText>{gestures.problem}</NoteText>
        </Show>
        <div class="gesture-columns">
          <div class="flashcard-grid">
            <For each={CARDS}>
              {(card) => (
                <CardSurface
                  class={["flashcard", { recognized: lit().includes(card.gesture), wide: card.wide }]}
                  data-card={attrValue(nameOf(card.gesture))}
                  data-recognized={attrValue(lit().includes(card.gesture))}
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
            <HeadReadout gestures={gestures} />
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

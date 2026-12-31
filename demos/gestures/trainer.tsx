import { attrValue, createSignal, onCleanup } from "../../src/internal/solid-compat";
import { createMemo, For, Show } from "solid-js";
import { render } from "@solidjs/web";
import { PrimaryButton, SecondaryButton } from "../../src/components/Button";
import { SpacedStack } from "../../src/components/Layout";
import { Picker } from "../../src/components/Picker";
import { SearchField } from "../../src/components/SearchInput";
import { CardSurface } from "../../src/components/Surface";
import { NoteText, SectionTitle, TextSublabel } from "../../src/components/Text";
import { TooltipIconButton } from "../../src/components/TooltipIconButton";
import { GESTURE_NAMES, GestureStage, type ModeGesture } from "../../src/gestures";
import { useHotkey } from "../../src/hooks/hotkeys/useHotkey";
import { loadBaseline, loadTheme } from "../../src/themes/loader";
import { CARDS, nameOf } from "./cards";
import { useRememberedGestureMode } from "./rememberedCamera";
import { addCard, current, parseVocabulary, removeCard, see, skip, startTrainer } from "./trainer";
import "./demo.css";

const VOCABULARY_KEY = "gestures-demo:trainer-vocabulary";
const cardOf = (gesture: ModeGesture) => CARDS.find((card) => card.gesture === gesture)!;

function Trainer() {
  const [trainer, setTrainer] = createSignal(startTrainer(parseVocabulary(localStorage.getItem(VOCABULARY_KEY))));
  const [filter, setFilter] = createSignal("");
  const change = (next: ReturnType<typeof trainer>) => {
    setTrainer(next);
    localStorage.setItem(VOCABULARY_KEY, JSON.stringify(next.vocabulary));
  };
  const gestures = useRememberedGestureMode();
  let lit: readonly ModeGesture[] = [];
  onCleanup(
    gestures.watch((frame) => {
      lit = frame.lit;
      setTrainer((now) => see(now, frame.lit, performance.now()));
    }),
  );
  const next = () => setTrainer((now) => skip(now, lit));
  const remove = (gesture: ModeGesture) => change(removeCard(trainer(), gesture));
  const back = () => location.assign("./");
  useHotkey({ keys: () => ["s"], run: next });
  useHotkey({ keys: () => ["x"], run: () => remove(current(trainer())) });
  useHotkey({ keys: () => ["t"], run: back });

  // The card keyed by its gesture, so the picture is redrawn only when the card changes.
  const shown = createMemo(() => cardOf(current(trainer())));
  const green = () => trainer().hitAt !== null;
  const addable = () =>
    GESTURE_NAMES.filter((name) => !trainer().vocabulary.includes(name)).map((name) => ({
      id: name,
      label: nameOf(name),
    }));
  const listed = () => trainer().vocabulary.filter((name) => name.includes(filter().trim().toLowerCase()));

  return (
    <div class="gesture-page trainer-page">
      <SpacedStack>
        <SectionTitle>Gesture flashcards</SectionTitle>
        <div class="trainer-actions">
          <PrimaryButton onClick={gestures.toggle}>
            {gestures.isOpen ? "Turn camera off (h)" : "Turn camera on (h)"}
          </PrimaryButton>
          <SecondaryButton onClick={next}>Skip (s)</SecondaryButton>
          <SecondaryButton onClick={back}>All gestures (t)</SecondaryButton>
        </div>
        <Show when={gestures.problem}>
          <NoteText>{gestures.problem}</NoteText>
        </Show>
        <div class="trainer-columns">
          <CardSurface class={["flashcard trainer-card", { recognized: green() }]} data-recognized={attrValue(green())}>
            <div class="flashcard-row">
              <TextSublabel>Make this gesture</TextSublabel>
              <SectionTitle>{nameOf(shown().gesture)}</SectionTitle>
              <Show when={shown()} keyed>
                {(card) => card.picture()}
              </Show>
              <NoteText>
                {trainer().at + 1} / {trainer().vocabulary.length}
              </NoteText>
            </div>
          </CardSurface>
          <GestureStage gestures={gestures} />
        </div>
        <CardSurface>
          <SpacedStack>
            <SectionTitle>Vocabulary</SectionTitle>
            <Picker label="Add a gesture" placeholder="Add a gesture" options={addable()} picked={null}
              onPick={(gesture) => change(addCard(trainer(), gesture))} />
            <SearchField value={filter()} onInput={(e) => setFilter(e.currentTarget.value)} onClear={() => setFilter("")}
              clearIcon="×" placeholder="Filter" aria-label="Filter vocabulary" />
            <For each={listed()}>
              {(gesture) => (
                <div class="trainer-word">
                  <TextSublabel>{nameOf(gesture)}</TextSublabel>
                  <Show when={trainer().vocabulary.length > 1}>
                    <TooltipIconButton icon="close" label={`Remove ${nameOf(gesture)}`} onClick={() => remove(gesture)} />
                  </Show>
                </div>
              )}
            </For>
          </SpacedStack>
        </CardSurface>
      </SpacedStack>
    </div>
  );
}

loadBaseline();
loadTheme("hud");
render(() => <Trainer />, document.getElementById("root") as HTMLElement);

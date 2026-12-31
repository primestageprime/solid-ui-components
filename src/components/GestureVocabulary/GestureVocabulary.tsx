// ============================================
// GestureVocabulary — Composite (Depth 2)
// Tags: does:select, shows:field, data:enum
// The screen that binds hand gestures to commands: pick a gesture's command from
// its list, or press Record and make the gesture to find its list. It reads no
// camera: the caller passes what it heard. Owns zero CSS.
// ============================================
import { effectOn, createSignal, mergeProps } from "../../internal/solid-compat";
import { type Component, For } from "solid-js";
import { find, map } from "../../fn";
import {
  bind,
  COMMANDS,
  type CommandId,
  GESTURES,
  type GestureName,
  STARTER_VOCABULARY,
  type Vocabulary,
} from "../../handGestures/commands";
import { DefaultButton } from "../Button";
import { NarrowStack } from "../Layout";
import { Select, type SelectOption } from "../Select";
import { NoteText } from "../Text";

export interface GestureVocabularyProps {
  vocabulary: Vocabulary;
  onChange: (vocabulary: Vocabulary) => void;
  /** The last gesture the camera made out, as a new object each time. Record uses it. */
  heard?: { gesture: GestureName };
  /** True while Record is waiting, so the app can hold its commands back. */
  onRecording?: (recording: boolean) => void;
}

const NOTHING: SelectOption = { value: null, label: "Nothing" };
const OPTIONS: SelectOption[] = [NOTHING, ...map((c) => ({ value: c.id, label: c.label }), COMMANDS)];

export const GestureVocabulary: Component<GestureVocabularyProps> = (props) => {
  const [recording, setRecording] = createSignal(false);
  const [recorded, setRecorded] = createSignal<GestureName | null>(null);

  const record = (on: boolean) => {
    setRecording(on);
    if (on) setRecorded(null);
    props.onRecording?.(on);
  };
  effectOn(() => props.heard,
      (heard) => {
        if (!heard || !recording()) return;
        record(false);
        setRecorded(heard.gesture);
      },
      { defer: true },
    );

  const chosen = (gesture: GestureName): SelectOption =>
    find((o) => o.value === (props.vocabulary[gesture] ?? null), OPTIONS) ?? NOTHING;
  const hint = () => {
    if (recording()) return "Make the gesture now.";
    const made = find((g) => g.id === recorded(), GESTURES);
    return made ? `You made: ${made.label}. Choose its command below.` : "";
  };

  return (
    <NarrowStack>
      <DefaultButton onClick={() => record(!recording())}>
        {recording() ? "Cancel recording" : "Record a gesture"}
      </DefaultButton>
      <NoteText>{hint()}</NoteText>
      <For each={GESTURES}>
        {(g) => (
          <Select
            label={recorded() === g.id ? `▶ ${g.label}` : g.label}
            options={() => OPTIONS}
            value={() => chosen(g.id)}
            onChange={(o) =>
              o && props.onChange(bind(props.vocabulary, g.id, o.value as CommandId | null))
            }
          />
        )}
      </For>
      <DefaultButton onClick={() => props.onChange(STARTER_VOCABULARY)}>
        Back to the starter set
      </DefaultButton>
    </NarrowStack>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type GestureVocabularyOverrides = Record<never, never>;

/** Props that remain available to consumers of a curried GestureVocabulary variant. */
export type GestureVocabularyDataProps = Omit<GestureVocabularyProps, keyof GestureVocabularyOverrides>;

/** Bakes static defaults into a vocabulary screen. */
export function createGestureVocabulary(
  defaults: Partial<GestureVocabularyProps>,
): Component<GestureVocabularyDataProps> {
  return (props) => <GestureVocabulary {...mergeProps(defaults, props)} />;
}
